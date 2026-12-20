/*!
 * FoxNetSoft Bloom theme script (vanilla JS, no dependencies).
 * Sticky header state, mobile drawer, mega menu hover intent, header counters,
 * back-to-top, the mobile add-to-cart bar and the sticky product gallery. Options are classes on <html>
 * set by the optional companion plugin; nothing here requires the plugin.
 */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('bloom-js');

  var desktop = window.matchMedia('(min-width: 1024px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function onMq(mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn); }

  /* ---------- sticky header shadow ---------- */
  function initSticky() {
    var wrap = $('.bloom-header-wrap');
    if (!wrap || !('IntersectionObserver' in window)) return;
    var sentinel = doc.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none';
    doc.body.insertBefore(sentinel, doc.body.firstChild);
    new IntersectionObserver(function (entries) {
      var stuck = !entries[0].isIntersecting && root.classList.contains('bloom-sticky-header');
      wrap.classList.toggle('is-stuck', stuck);
    }, { rootMargin: '120px 0px 0px 0px' }).observe(sentinel);
  }

  /* ---------- mobile drawer ---------- */
  function initDrawer() {
    var drawer = $('#bloom-drawer'), button = $('.bloom-menu-button');
    if (!drawer || !button) return;
    var backdrop = $('.bloom-drawer-backdrop'), closeBtn = $('.bloom-drawer__close', drawer);
    var extra = $('.bloom-drawer__extra', drawer);
    var selectors = $('.bn-utility-menu > .header-selectors-wrapper');
    var selectorsHome = selectors ? selectors.parentNode : null;
    var lastFocus = null;

    // account and wishlist links for the drawer (copies without ids)
    if (extra && !extra.firstChild) {
      var list = doc.createElement('div');
      list.className = 'bloom-drawer__links';
      $$('.header-links a.ico-account, .header-links a.ico-login, .header-links a.ico-register, .header-links a.ico-inbox, .header-links a.ico-wishlist, .header-links a.ico-logout').forEach(function (a) {
        var c = doc.createElement('a');
        c.href = a.getAttribute('href');
        c.className = a.className.replace(/\bbloom-hl__btn\b/, '').trim();
        var icon = a.querySelector('.bloom-icon');
        if (icon) c.appendChild(icon.cloneNode(false));
        var label = a.querySelector('.bloom-hl__label, .wishlist-label, .inbox-label');
        c.appendChild(doc.createTextNode(' ' + (label ? label.textContent : a.textContent).trim()));
        list.appendChild(c);
      });
      if (list.firstChild) extra.appendChild(list);
    }

    function placeSelectors() {
      if (!selectors || !extra) return;
      if (desktop.matches) { if (selectors.parentNode !== selectorsHome) selectorsHome.appendChild(selectors); }
      else if (selectors.parentNode !== extra) extra.appendChild(selectors);
    }
    placeSelectors();

    function focusables() {
      return $$('a[href], button:not([disabled]), select, input, [tabindex]:not([tabindex="-1"])', drawer)
        .filter(function (el) { return el.offsetParent !== null; });
    }
    function open() {
      lastFocus = doc.activeElement;
      drawer.classList.add('is-open');
      if (backdrop) { backdrop.hidden = false; requestAnimationFrame(function () { backdrop.classList.add('is-open'); }); }
      root.classList.add('bloom-drawer-open');
      button.setAttribute('aria-expanded', 'true');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('role', 'dialog');
      setTimeout(function () { (closeBtn || focusables()[0] || drawer).focus(); }, 30);
    }
    function close(restore) {
      if (!drawer.classList.contains('is-open')) return;
      drawer.classList.remove('is-open');
      drawer.removeAttribute('aria-modal');
      drawer.removeAttribute('role');
      if (backdrop) { backdrop.classList.remove('is-open'); setTimeout(function () { backdrop.hidden = true; }, reduceMotion.matches ? 0 : 280); }
      root.classList.remove('bloom-drawer-open');
      button.setAttribute('aria-expanded', 'false');
      if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus();
    }
    button.addEventListener('click', function () { drawer.classList.contains('is-open') ? close() : open(); });
    if (closeBtn) closeBtn.addEventListener('click', function () { close(); });
    if (backdrop) backdrop.addEventListener('click', function () { close(); });
    drawer.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    onMq(desktop, function () { close(false); placeSelectors(); });
  }

  /* ---------- mega menu: hover intent, touch, keyboard ---------- */
  function initMenu() {
    var items = $$('.bloom-drawer .menu > .menu__item.menu-dropdown');
    if (!items.length) return;
    var openItem = null;
    function setOpen(item) {
      if (openItem && openItem !== item) openItem.classList.remove('is-open');
      openItem = item;
      if (item) item.classList.add('is-open');
      items.forEach(function (it) {
        var a = it.querySelector('.menu__item-toggle > .menu__link');
        if (a) a.setAttribute('aria-expanded', it === item ? 'true' : 'false');
      });
    }
    items.forEach(function (item) {
      var timer;
      item.addEventListener('mouseenter', function () {
        if (!desktop.matches) return;
        clearTimeout(timer);
        timer = setTimeout(function () { setOpen(item); }, openItem ? 0 : 110);
      });
      item.addEventListener('mouseleave', function () {
        if (!desktop.matches) return;
        clearTimeout(timer);
        timer = setTimeout(function () { if (openItem === item) setOpen(null); }, 180);
      });
      var link = item.querySelector('.menu__item-toggle > .menu__link');
      if (link) link.addEventListener('click', function (e) {
        // first tap on a touch screen opens the panel, the second follows the link
        if (desktop.matches && item.dataset.bloomTouch === '1' && openItem !== item) { e.preventDefault(); setOpen(item); }
      });
      item.addEventListener('pointerdown', function (e) { item.dataset.bloomTouch = e.pointerType === 'touch' ? '1' : '0'; });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !desktop.matches) return;
      var cur = openItem || (doc.activeElement && doc.activeElement.closest && doc.activeElement.closest('.menu > .menu__item'));
      if (!cur) return;
      setOpen(null);
      cur.classList.add('is-closing');
      var a = cur.querySelector('.menu__link'); if (a) a.focus();
      setTimeout(function () { cur.classList.remove('is-closing'); }, 50);
      cur.addEventListener('focusout', function rm() { cur.classList.remove('is-closing'); cur.removeEventListener('focusout', rm); });
    });
    doc.addEventListener('click', function (e) { if (openItem && !openItem.contains(e.target)) setOpen(null); });
  }

  /* ---------- header counters: "(3)" from nop's AJAX cart becomes "3" ---------- */
  function initCounters() {
    var box = $('.header-links');
    if (!box) return;
    function normalize() {
      $$('.cart-qty, .wishlist-qty, .inbox-unread', box).forEach(function (el) {
        var m = (el.textContent || '').match(/\d+/);
        var n = m ? m[0] : '0';
        if (el.textContent !== n) el.textContent = n;
        if (el.getAttribute('data-count') !== n) el.setAttribute('data-count', n);
        el.classList.add('bloom-count');
      });
    }
    normalize();
    if ('MutationObserver' in window) new MutationObserver(function () { normalize(); }).observe(box, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- back to top ---------- */
  function initToTop() {
    var btn = $('.bloom-totop');
    if (!btn) return;
    var ticking = false;
    function update() { ticking = false; btn.classList.toggle('is-visible', window.scrollY > window.innerHeight * 1.5); }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    btn.hidden = false;
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' }); var s = $('.skip'); if (s) s.focus({ preventScroll: true }); });
    update();
  }

  /* ---------- product page: mobile add-to-cart bar ---------- */
  function initBuyBar() {
    var page = $('.product-details-page');
    if (!page || !('IntersectionObserver' in window)) return;
    var real = $('.overview .add-to-cart-button', page) || $('.add-to-cart-button', page);
    var panel = real && (real.closest('.add-to-cart') || real.parentNode);
    if (!real || !panel) return;
    var name = $('.product-name h1', page);
    var bar = doc.createElement('div');
    bar.className = 'bloom-buybar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div class="bloom-buybar__info"><span class="bloom-buybar__name"></span><span class="bloom-buybar__price"></span></div><button type="button" class="button-1 bloom-buybar__button" tabindex="-1"></button>';
    $('.bloom-buybar__name', bar).textContent = name ? name.textContent.trim() : '';
    $('.bloom-buybar__button', bar).textContent = (real.textContent || '').trim();
    $('.bloom-buybar__button', bar).addEventListener('click', function () {
      if (real.disabled) { panel.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      real.click();
    });
    doc.body.appendChild(bar);
    function price() {
      var p = $('.overview .product-price [id^="price-value"], .overview .product-price span', page);
      $('.bloom-buybar__price', bar).textContent = p ? p.textContent.trim() : '';
    }
    // a scroll check, not only an IntersectionObserver: when the page jumps past the panel (anchor link,
    // restored scroll position) the panel goes from below the fold to above it without ever intersecting
    var shown = false, ticking = false;
    function update() {
      ticking = false;
      var show = !desktop.matches && panel.getBoundingClientRect().bottom < 0;
      if (show === shown) return;
      shown = show;
      if (show) price();
      bar.classList.toggle('is-visible', show);
      root.classList.toggle('bloom-has-buybar', show);
    }
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    new IntersectionObserver(request).observe(panel);
    update();
  }

  /* ---------- product page: a gallery taller than the window sticks by its bottom edge ---------- */
  function initStickyGallery() {
    var box = $('.product-essential > .gallery');
    if (!box) return;
    function update() {
      box.style.top = '';
      if (!desktop.matches || getComputedStyle(box).position !== 'sticky') return;
      var top = parseFloat(getComputedStyle(box).top) || 0;
      var overflow = box.offsetHeight + top + 24 - window.innerHeight;
      if (overflow > 0) box.style.top = (top - overflow) + 'px';
    }
    update();
    window.addEventListener('resize', update);
    if ('ResizeObserver' in window) new ResizeObserver(function () { update(); }).observe(box);
  }

  /* ---------- product page: a link to a panel (#...) opens it ---------- */
  function initPanels() {
    function openTarget() {
      if (!location.hash || location.hash.length < 2) return;
      var el = null;
      try { el = doc.querySelector(location.hash); } catch (e) { return; }
      var panel = el && el.closest && el.closest('details.bloom-panel');
      if (panel && !panel.open) panel.open = true;
    }
    openTarget();
    window.addEventListener('hashchange', openTarget);
  }

  function init() {
    [initSticky, initDrawer, initMenu, initCounters, initToTop, initBuyBar, initStickyGallery, initPanels].forEach(function (fn) {
      try { fn(); } catch (err) { if (window.console) console.warn('Bloom:', err); }
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();

/* Book Nest: Reading Edit, approved steady-copy hero */
(() => {
 const init=()=>{
  const page=document.querySelector('.home-page .page-body');
  if(!page||page.querySelector('.bnHome,.bn-editorial'))return;
  const sliders=[...new Set([...page.querySelectorAll('.nop-slider,.bxslider-list')].map(x=>x.closest('.bx-wrapper')||x))];
  if(sliders.length!==1)return;
  const original=sliders[0],reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const root='/Themes/Bloom/Content/images/booknest-reading-edit/';
  const hero=document.createElement('section');hero.className='bnHome';hero.hidden=true;hero.setAttribute('aria-label','Explore Book Nest');
  hero.innerHTML='<div class="bnHomeCopy"><p class="bnHomeLabel">Books, bookmarks, mugs &amp; gifts</p><h1>Your Next Chapter<em>Starts Here</em></h1><p class="bnHomeIntro">A quiet place to find something worth reading.</p><div class="bnHomeCtas"><a href="/books">Explore Books <span aria-hidden="true">→</span></a><a href="/book-gifts">Explore Gifts <span aria-hidden="true">→</span></a></div></div><div class="bnHomeMedia"><video muted playsinline loop preload="metadata" aria-hidden="true"></video><button class="bnHomeToggle" type="button"></button></div>';
  const style=document.createElement('style');style.textContent=".bnHome[hidden],.bnHomeOld[hidden]{display:none!important}.bnHome{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);background:#f3e9dd;border-radius:22px;overflow:hidden;margin:0 auto 26px;isolation:isolate;direction:ltr;text-align:left}.bnHomeCopy{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:clamp(23px,4.5vw,66px) clamp(23px,3.7vw,56px);min-width:0}.bnHomeLabel{font:700 11px/1.4 system-ui,sans-serif;letter-spacing:.08em;color:#722b43;margin:0 0 13px;text-transform:uppercase}.bnHome h1{font:normal clamp(32px,4.4vw,66px)/1.02 Georgia,serif;letter-spacing:-.047em;color:#30211e;margin:0}.bnHome h1 em{display:block;font-weight:400;color:#722b43}.bnHomeIntro{font:400 15px/1.55 system-ui,sans-serif;color:#665552;margin:17px 0 20px}.bnHomeCtas{display:flex;gap:12px 21px;flex-wrap:wrap;align-items:center}.bnHomeCtas a{display:inline-block;font:650 14px/1.4 system-ui,sans-serif;color:#722b43;padding:9px 1px;text-decoration:none}.bnHomeCtas a:first-child{padding:11px 15px;background:#722b43;color:#fff4e8!important;border-radius:8px}.bnHomeCtas a:hover{text-decoration:underline}.bnHomeMedia{position:relative;display:grid;min-width:0;align-self:stretch;min-height:clamp(286px,29vw,420px);background:#f1e3d7}.bnHomeMedia video{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;object-position:center}.bnHomeToggle{position:absolute;bottom:14px;right:14px;padding:0;width:42px;height:42px;display:grid;place-items:center;color:#722b43;background:#fff7ed;border:1px solid #dcc8be;border-radius:16px;font:700 16px/1 system-ui,sans-serif;cursor:pointer}.bnHomeToggle svg{width:16px;height:16px;fill:currentColor}.bnHomeToggle:focus-visible,.bnHomeCtas a:focus-visible{outline:2px solid #722b43;outline-offset:3px}@media(max-width:650px){.bnHome{grid-template-columns:1fr;border-radius:16px}.bnHomeCopy{padding:23px 21px}.bnHome h1{font-size:clamp(30px,8vw,44px)}.bnHomeMedia{min-height:0;aspect-ratio:4/3}.bnHomeMedia video{object-fit:contain}.bnHomeIntro{margin:12px 0 14px}}";document.head.append(style);
  const video=hero.querySelector('video'),toggle=hero.querySelector('button');
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.poster=root+'gift-box-hero.webp';
  let pausedByUser=false;
  function show(){hero.hidden=false;original.classList.add('bnHomeOld');original.hidden=true;}
  function fallback(){video.style.visibility='hidden';toggle.hidden=true;hero.classList.add('bnHomePosterOnly');show();}
  function toggleState(){
   toggle.setAttribute('aria-label',video.paused?'Play banner video':'Pause banner video');
   toggle.innerHTML=video.paused?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2v12l10-6z"/></svg>':'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h2v12H4zm6 0h2v12h-2z"/></svg>';
  }
  const play=()=>video.play().catch(()=>{show();toggleState();});
  toggle.onclick=()=>{if(video.paused){pausedByUser=false;play();}else{pausedByUser=true;video.pause();}};
  video.addEventListener('playing',()=>{show();toggleState();});
  video.addEventListener('loadeddata',()=>{show();toggleState();});
  video.addEventListener('pause',toggleState);
  video.addEventListener('error',fallback);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();else if(!reduce.matches&&!pausedByUser)play();});
  reduce.addEventListener('change',()=>{if(reduce.matches)video.pause();else if(!pausedByUser)play();});
  original.before(hero);show();toggleState();video.src=root+'gift-box-hero.mp4';
  if(!reduce.matches)play();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* Book Nest: approved edge-to-edge category artwork */
(() => {
 const galleries={
 'books':['books','A warm library with bookshelves and a reading table','THE BOOKSHELF'],
 'reading-accessories':['accessories','Brass bookmarks and a reading lamp on a desk','BOOKMARKS & READING TOOLS'],
 'cozy-time':['cozy','Ceramic mugs and an open book beside a sunny window','CUPS & DRINKWARE'],
 'book-gifts':['gifts','Wrapped reading gifts with burgundy ribbons','GIFTS FOR READERS']
 };
 const mount=async()=>{
  const page=document.querySelector('.category-page');
  if(!page||page.querySelector(':scope > .bnCatEdge'))return;
  const slug=location.pathname.replace(/\/$/,'').split('/').pop().toLowerCase();
  const row=Object.hasOwn(galleries,slug)?galleries[slug]:null;
  if(!row)return;
  const title=page.querySelector(':scope > .page-title');if(!title)return;
  const desc=page.querySelector(':scope > .page-body > .category-description');
  const photo=new Image();photo.className='bnCatPhoto--'+row[0];photo.alt=row[1];photo.width=1152;photo.height=864;photo.decoding='async';photo.fetchPriority='high';photo.loading='eager';
  const asset='/Themes/Bloom/Content/images/booknest-reading-edit/'+row[0];photo.onerror=()=>{photo.onerror=null;photo.src=asset+'.jpg';};photo.src=asset+'-category.webp';
  // Mount the title immediately while the picture loads.
  if(!title.isConnected)return;
  const style=document.createElement('style');style.textContent=".category-page > .bnCatEdge{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);align-items:stretch;margin:0 0 var(--bloom-space-6,28px);background:#f3eae1;border-radius:19px;overflow:hidden;isolation:isolate}.bnCatCopy{min-width:0;display:flex;flex-direction:column;justify-content:center;padding:clamp(24px,4.8vw,57px);text-align:start}.bnCatCopy>.page-title{background:none!important;padding:0!important;margin:0!important;border-radius:0;justify-content:flex-start;text-align:inherit;overflow:visible}.bnCatCopy>.page-title h1{font-size:var(--bloom-fs-2xl,clamp(28px,4vw,52px));margin:0;color:inherit}.bnCatCopy>.category-description{margin:12px 0 0;padding:0;background:none;color:var(--bloom-text-muted,#655152);text-align:inherit;max-width:55ch}.bnCatCopy>.category-description p:last-child{margin-bottom:0}.bnCatCopy::after{content:'';width:38px;height:1px;background:#a47782;margin-top:18px}.bnCatKicker{font:700 11px/1.4 system-ui,sans-serif;letter-spacing:.08em;color:#722b43;margin:0 0 12px}.bnCatMedia{position:relative;background:#ece1d4;min-height:clamp(224px,23vw,330px)}.bnCatMedia img{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover;object-position:50% 55%}.bnCatMedia .bnCatPhoto--accessories{object-position:50% 65%}.bnCatMedia .bnCatPhoto--cozy{object-position:50% 60%}@media(max-width:650px){.category-page>.bnCatEdge{grid-template-columns:1fr;border-radius:16px}.bnCatCopy{padding:22px 20px}.bnCatMedia{min-height:0;aspect-ratio:4/3}.bnCatMedia img{object-fit:contain}}";document.head.append(style);
  const hero=document.createElement('div');hero.className='bnCatEdge';
  const copy=document.createElement('div');copy.className='bnCatCopy';
  const media=document.createElement('div');media.className='bnCatMedia';
  if(!document.documentElement.lang.toLowerCase().startsWith('ar')){const kicker=document.createElement('p');kicker.className='bnCatKicker';kicker.textContent=row[2];copy.append(kicker);}
  title.before(hero);copy.append(title);if(desc)copy.append(desc);media.append(photo);hero.append(copy,media);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();


/* Book Nest About: one-time entrance motion */
(function () {
    function initAboutMotion() {
        var about = document.querySelector('.bn-about-editorial');
        if (!about || !('IntersectionObserver' in window)) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('bn-about-in');
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -36px 0px', threshold: 0.1 });

        about.querySelectorAll('.bn-about-origin, .bn-about-collections, .bn-about-helper')
            .forEach(function (section) {
                // Leave sections already fully visible in their final position.
                if (section.getBoundingClientRect().bottom > window.innerHeight - 36) {
                    observer.observe(section);
                }
            });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAboutMotion, { once: true });
    } else {
        initAboutMotion();
    }
}());


/* Book Nest: keep the native image tooltip from covering the cart row. */
(function () {
  function cleanCartPictureTitles() {
    document.querySelectorAll('.shopping-cart-page table.cart td.product-picture > a > img[title], .home-page-product-grid .product-item .picture a[title], .home-page-product-grid .product-item .picture img[title]')
      .forEach(function (image) { image.removeAttribute('title'); });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', cleanCartPictureTitles, { once: true });
  } else {
    cleanCartPictureTitles();
  }
}());


/* Book Nest: preserve the order review sequence for keyboard and screen reader users. */
(function () {
  function arrangePayPalReview() {
    var form = document.querySelector('.order-confirm-page #confirm-order-form');
    if (!form || !form.querySelector('input[name="OrderGuid"]')) return;
    var pane = form.closest('.section.confirm-order');
    var layout = pane && pane.parentElement;
    var summary = layout && layout.querySelector(':scope > .order-summary');
    if (!summary) return;
    summary.after(pane);
    var arabic = /^ar(?:-|$)/i.test(document.documentElement.lang) || document.documentElement.dir === 'rtl';
    function addReviewHeading(parent, className, title) {
      if (!parent || parent.querySelector('.' + className)) return;
      var h = document.createElement('h2');
      h.className = 'bn-review-heading ' + className;
      h.textContent = title;
      parent.prepend(h);
    }
    addReviewHeading(summary.querySelector('#shopping-cart-form > .table-wrapper'), 'bn-review-items', arabic ? '\u0645\u0646\u062a\u062c\u0627\u062a \u0627\u0644\u0637\u0644\u0628' : 'Items in your order');
    addReviewHeading(summary.querySelector('#shopping-cart-form .cart-footer > .totals'), 'bn-review-total', arabic ? '\u0645\u0644\u062e\u0635 \u0627\u0644\u0645\u0628\u0644\u063a' : 'Order totals');
    summary.querySelectorAll('.order-review-data li.fax').forEach(function (row) {
      if (/[:：]\s*$/.test(row.textContent.trim())) row.hidden = true;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrangePayPalReview, { once: true });
  else arrangePayPalReview();
}());


/* Home-only media controls: use the existing chat widget and defer the gift film. */
(() => {
  function init() {
    const hero = document.querySelector('.home-page .bn-editorial');
    if (!hero) return;

    const video = document.querySelector('.home-page #bn-gift-film');
    const toggle = document.querySelector('.home-page .bn-gift-edit__toggle');
    if (!video || !toggle) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false;
    let userPaused = false;
    let manual = false;
    const sync = () => { toggle.textContent = video.paused ? 'Play video' : 'Pause video'; };
    const play = () => video.play().catch(sync);
    video.defaultMuted = true;
    video.muted = true;
    video.controls = false;
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      userPaused = !video.paused;
      manual = !userPaused;
      if (userPaused) video.pause(); else play();
    });
    ['play', 'pause', 'ended'].forEach(event => video.addEventListener(event, sync));
    const refresh = () => {
      if (!inView || document.hidden || userPaused || (reduce.matches && !manual)) video.pause();
      else play();
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) manual = false;
        refresh();
      }, { threshold: .23 }).observe(video);
    }
    document.addEventListener('visibilitychange', refresh);
    reduce.addEventListener('change', () => { manual = false; refresh(); });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true });
  else init();
})();
