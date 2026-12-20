using System.Text.Encodings.Web;
using System.Text.Unicode;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Mvc;
using Nop.Core;
using Nop.Core.Domain.Customers;
using Nop.Core.Domain.Logging;
using Nop.Core.Domain.Orders;
using Nop.Core.Domain.Payments;
using Nop.Data;
using Nop.Services.Orders;
using Nop.Core.Http;

namespace Nop.Web.Controllers;

public sealed class StoreFeedbackController(
    IRepository<ActivityLogType> types,
    IRepository<ActivityLog> activities,
    IWorkContext workContext,
    IStoreContext storeContext,
    IOrderService orders) : BasePublicController
{
    private const string FeedbackType = "BookNest.PaidOrderFeedback";
    private static readonly HtmlEncoder FeedbackEncoder = HtmlEncoder.Create(UnicodeRanges.All);
    private static readonly SemaphoreSlim WriteLock = new(1);
    private static readonly FixedWindowRateLimiter Limit = new(new FixedWindowRateLimiterOptions
    {
        PermitLimit = 30,
        Window = TimeSpan.FromMinutes(1),
        QueueLimit = 0,
        AutoReplenishment = true
    });

    public static bool CanRateOrder(Order order, int customerId, int storeId) =>
        order is { Deleted: false, PaymentStatus: PaymentStatus.Paid } &&
        customerId > 0 && order.CustomerId == customerId && order.StoreId == storeId &&
        order.OrderStatus != OrderStatus.Cancelled;

    [HttpPost("store-feedback")]
    [ValidateAntiForgeryToken]
    [RequestSizeLimit(12000)]
    public async Task<IActionResult> Submit([FromForm] int orderId, [FromForm] int rating,
        [FromForm] string comment, [FromForm] string website, CancellationToken cancellationToken)
    {
        using var lease = Limit.AttemptAcquire();
        if (!lease.IsAcquired)
            return StatusCode(StatusCodes.Status429TooManyRequests);

        if (orderId <= 0)
            return NotFound();

        var customer = await workContext.GetCurrentCustomerAsync();
        if (customer is null || customer.IsSearchEngineAccount())
            return NotFound();

        var store = await storeContext.GetCurrentStoreAsync();
        var order = await orders.GetOrderByIdAsync(orderId);
        if (!CanRateOrder(order, customer.Id, store.Id))
            return NotFound();

        if (!ModelState.IsValid || rating is < 1 or > 5 || comment?.Length > 500 || !string.IsNullOrWhiteSpace(website))
            return ReturnToForm(order.Id, "invalid");

        await WriteLock.WaitAsync(cancellationToken);
        try
        {
            var activityType = await types.Table.FirstOrDefaultAsync(x => x.SystemKeyword == FeedbackType);
            if (activityType is null)
            {
                activityType = new ActivityLogType { SystemKeyword = FeedbackType, Name = "Book Nest: Paid order feedback", Enabled = true };
                await types.InsertAsync(activityType);
            }
            if (!activityType.Enabled)
                return ReturnToForm(order.Id, "unavailable");

            if (await activities.Table.AnyAsync(x => x.ActivityLogTypeId == activityType.Id &&
                x.EntityName == "Order" && x.EntityId == order.Id))
                return ReturnToForm(order.Id, "duplicate");

            var note = comment?.Trim();
            var displayOrder = FeedbackEncoder.Encode(order.CustomOrderNumber ?? order.Id.ToString());
            await activities.InsertAsync(new ActivityLog
            {
                ActivityLogTypeId = activityType.Id,
                CustomerId = customer.Id,
                EntityId = order.Id,
                EntityName = "Order",
                Comment = $"Order #{displayOrder} | Checkout experience: {rating}/5" +
                          (string.IsNullOrEmpty(note) ? "" : $" | {FeedbackEncoder.Encode(note)}"),
                CreatedOnUtc = DateTime.UtcNow,
                IpAddress = string.Empty
            });
        }
        finally
        {
            WriteLock.Release();
        }

        return ReturnToForm(order.Id, "sent");
    }

    private IActionResult ReturnToForm(int id, string status)
    {
        TempData[$"BookNestPaidFeedback:{id}"] = status;
        var root = Url.RouteUrl(NopRouteNames.General.HOMEPAGE) ?? Url.Content("~/");
        return LocalRedirect(root + "?feedbackOrderId=" + id + "#store-feedback");
    }
}
