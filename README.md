<p align="center">
  <img src="src/Presentation/Nop.Web/Themes/Bloom/Content/images/book-nest-warm-lockup.svg" alt="Book Nest" width="240">
</p>

# Book Nest

**An online bookstore and gift shop for readers.**

Book Nest started with a question: *What do you buy for someone who loves reading when you don't know which books they already own?* I built a store where you can find your next book, pick up a reading accessory, or choose a gift that fits your budget.

## Explore the store

### 01 · Books

From fantasy and mystery to self-development and psychology.

<img src="src/Presentation/Nop.Web/Themes/Bloom/Content/images/booknest-reading-edit/books-category.webp" alt="Book Nest Books collection" width="640">

### 02 · Reading Accessories

Bookmarks and little extras that make reading more enjoyable.

<img src="src/Presentation/Nop.Web/Themes/Bloom/Content/images/booknest-reading-edit/accessories-category.webp" alt="Book Nest Reading Accessories collection" width="640">

### 03 · Cozy Time

Mugs and reading lights for a quiet evening with a book.

<img src="src/Presentation/Nop.Web/Themes/Bloom/Content/images/booknest-reading-edit/cozy-category.webp" alt="Book Nest Cozy Time collection" width="640">

### 04 · Book Gifts

Ready-to-give sets for the reader on your list.

<img src="src/Presentation/Nop.Web/Themes/Bloom/Content/images/booknest-reading-edit/gifts-category.webp" alt="Book Nest Book Gifts collection" width="640">

---


## What I built

- **Storefront:** I customized the nopCommerce Bloom theme with Book Nest branding, a responsive storefront, and a reading-themed homepage with a gift-box video.
- **Shopping:** Customers can browse the four collections, view product details, save favorites, and add items to the cart. When the configured **BOOKNEST10** voucher is active, eligible products show a preview of the **10% discount**. Customers enter the code in the cart to apply it.
- **AI Gift Assistant:** A Jotform AI widget helps customers find books and reading gifts based on who they're shopping for and how much they want to spend. Try: *“What can I get a friend who loves reading for under $20?”*
- **Checkout and feedback:** nopCommerce handles the cart, checkout, orders, and discounts. The demo uses **PayPal Sandbox** when configured. Customers can leave one store rating per paid order.
- **Store administration:** Products, categories, customers, discounts, and orders are managed through the nopCommerce admin panel.

## Business model

Book Nest sells books, reading accessories, and gifts directly to readers and people buying gifts for them. Revenue comes from product sales. The main operating costs are inventory, packaging, and running the store.

## Run locally

**Stack:** nopCommerce 5.00, ASP.NET Core / .NET 10, SQL Server for the demo, the Bloom theme, and a Jotform widget.

1. Install the .NET 10 SDK and have a SQL Server instance available.
2. From the repository root, run:

```bash
dotnet run --project src/Presentation/Nop.Web/Nop.Web.csproj
```

3. Open the local URL printed in the terminal and finish the nopCommerce setup. Select Bloom under the store's theme settings.
4. Configure the catalog, voucher, Jotform widget, and PayPal Sandbox separately. The demo database and service credentials are **not** included in this repository.

Book Nest is Deyaa Alwardat's storefront project, built on [nopCommerce](https://www.nopcommerce.com/). See [LICENSE.md](LICENSE.md) for platform licensing.
