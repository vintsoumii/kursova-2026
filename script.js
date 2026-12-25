document.addEventListener('DOMContentLoaded', () => {
  // =========================================================
  // 1. ПЕРЕМИКАЧ ТЕМИ (MORNING MIST / DARK)
  // =========================================================
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');

  const savedTheme = localStorage.getItem('noira-theme') || 'light';
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = htmlEl.getAttribute('data-theme');
      const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
      applyTheme(nextTheme);
      localStorage.setItem('noira-theme', nextTheme);
    });
  }

  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme === 'light' ? 'MIST' : 'NOIR';
    }
  }

  // =========================================================
  // 2. МОБІЛЬНЕ БУРГЕР-МЕНЮ ТА БЛОКУВАННЯ СКРОЛУ
  // =========================================================
  const burgerBtn = document.getElementById('burgerBtn');
  const mainNav = document.getElementById('mainNav');
  const navOverlay = document.getElementById('navOverlay');
  const navLinks = document.querySelectorAll('.nav-link');
  const headerEl = document.querySelector('.header');

  function toggleBodyScroll(isLocked) {
    document.body.classList.toggle('no-scroll', isLocked);
  }

  function syncMenuLogoVisibility() {
    const isMenuOpen = !!(mainNav && mainNav.classList.contains('open'));
    document.body.classList.toggle('nav-open', isMenuOpen);
    if (headerEl) {
      headerEl.classList.toggle('menu-open', isMenuOpen);
    }
  }

  function openMenu() {
    if (!burgerBtn || !mainNav || !navOverlay) return;
    burgerBtn.classList.add('active');
    burgerBtn.setAttribute('aria-expanded', 'true');
    mainNav.classList.add('open');
    navOverlay.classList.add('open');
    syncMenuLogoVisibility();
    toggleBodyScroll(true);
  }

  function closeMenu() {
    if (!burgerBtn || !mainNav || !navOverlay) return;
    burgerBtn.classList.remove('active');
    burgerBtn.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('open');
    navOverlay.classList.remove('open');
    syncMenuLogoVisibility();
    if (!cartDrawer || !cartDrawer.classList.contains('open')) {
      toggleBodyScroll(false);
    }
  }

  if (burgerBtn) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = mainNav && mainNav.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', closeMenu);
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
      closeMenu();
    });
  });

  // =========================================================
  // 3. TOAST-СПОВІЩЕННЯ
  // =========================================================
  const toastEl = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  }

  // =========================================================
  // 4. ПОШУК ТА ФІЛЬТРАЦІЯ ТОВАРІВ
  // =========================================================
  const searchBtn = document.getElementById('searchBtn');
  const searchBar = document.getElementById('searchBar');
  const searchInput = document.getElementById('searchInput');
  const productCards = document.querySelectorAll('.product-card');

  if (searchBtn && searchBar && searchInput) {
    searchBtn.addEventListener('click', () => {
      searchBar.classList.toggle('open');
      if (searchBar.classList.contains('open')) {
        searchInput.focus();
      }
    });

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      productCards.forEach((card) => {
        const category = (card.dataset.category || '').toLowerCase();
        const name = (card.dataset.name || '').toLowerCase();
        const isMatch = category.includes(query) || name.includes(query);
        card.style.display = isMatch ? 'flex' : 'none';
      });
    });
  }

  // =========================================================
  // 5. ФУНКЦІОНАЛЬНИЙ КОШИК (МОДАЛЬНИЙ DRAWER)
  // =========================================================
  const cartBtn = document.getElementById('cartBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartCloseBtn = document.getElementById('cartCloseBtn');
  const cartItemsList = document.getElementById('cartItemsList');
  const cartTotalPriceEl = document.getElementById('cartTotalPrice');
  const cartCountEl = document.getElementById('cartCount');
  const checkoutBtn = document.getElementById('checkoutBtn');

  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('noira-cart-items')) || [];
  } catch (e) {
    cart = [];
  }

  function saveCart() {
    try {
      localStorage.setItem('noira-cart-items', JSON.stringify(cart));
    } catch (e) {}
    renderCart();
  }

  function renderCart() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    if (cartCountEl) cartCountEl.textContent = totalQty;
    if (cartTotalPriceEl) cartTotalPriceEl.textContent = `$${totalPrice}`;

    if (!cartItemsList) return;

    if (cart.length === 0) {
      cartItemsList.innerHTML = '<p class="cart-empty-msg">Ваш кошик поки порожній</p>';
      return;
    }

    cartItemsList.innerHTML = cart
      .map(
        (item, index) => `
        <div class="cart-item-row">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">$${item.price} &times; ${item.qty} = $${item.price * item.qty}</div>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" data-action="dec" data-index="${index}">&minus;</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-index="${index}">+</button>
            <button class="remove-item-btn" data-action="del" data-index="${index}" title="Видалити">&times;</button>
          </div>
        </div>
      `
      )
      .join('');
  }

  function addToCart(name, price) {
    const numericPrice = Number(price) || 0;
    const existingItem = cart.find((item) => item.name === name);
    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({ name, price: numericPrice, qty: 1 });
    }
    saveCart();
    showToast(`Додано до кошика: ${name} ($${numericPrice})`);
  }

  function openCart() {
    closeMenu();
    if (cartDrawer) {
      cartDrawer.classList.add('open');
      cartDrawer.style.transform = 'translateX(0)';
    }
    if (cartOverlay) {
      cartOverlay.classList.add('open');
    }
    toggleBodyScroll(true);
  }

  function closeCart() {
    if (cartDrawer) {
      cartDrawer.classList.remove('open');
      cartDrawer.style.transform = '';
    }
    if (cartOverlay) {
      cartOverlay.classList.remove('open');
    }
    if (!mainNav || !mainNav.classList.contains('open')) {
      toggleBodyScroll(false);
    }
  }

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      closeCart();
    }
  });

  if (cartItemsList) {
    cartItemsList.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const index = Number(btn.dataset.index);
      const action = btn.dataset.action;

      if (action === 'inc') {
        cart[index].qty += 1;
      } else if (action === 'dec') {
        if (cart[index].qty > 1) {
          cart[index].qty -= 1;
        } else {
          cart.splice(index, 1);
        }
      } else if (action === 'del') {
        cart.splice(index, 1);
      }
      saveCart();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('Кошик порожній — оберіть речі з колекції');
        return;
      }
      cart = [];
      saveCart();
      closeCart();
      showToast('Дякуємо! Ваше замовлення NOIRA прийнято в обробку.');
    });
  }

  productCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const itemName = card.dataset.name || (card.dataset.category || 'ITEM').toUpperCase();
      const price = card.dataset.price || '150';
      addToCart(itemName, price);
    });
  });

  renderCart();

  // =========================================================
  // 6. SWIPER.JS ДЛЯ СЕКЦІЇ "VIEW ON A MODEL" (LOOKBOOK)
  // =========================================================
  const modelsSwiperEl = document.getElementById('modelsSwiper');
  if (modelsSwiperEl && typeof Swiper !== 'undefined') {
    try {
      new Swiper('#modelsSwiper', {
        loop: true,
        spaceBetween: 24,
        grabCursor: true,
        navigation: {
          nextEl: '#modelsSwiper .swiper-button-next',
          prevEl: '#modelsSwiper .swiper-button-prev',
        },
        pagination: {
          el: '#modelsSwiper .swiper-pagination',
          clickable: true,
        },
        breakpoints: {
          0: { slidesPerView: 1, spaceBetween: 16 },
          520: { slidesPerView: 2, spaceBetween: 20 },
          820: { slidesPerView: 3, spaceBetween: 24 },
          1120: { slidesPerView: 4, spaceBetween: 28 },
        },
      });
    } catch (e) {}
  }

  const modelCards = document.querySelectorAll('.model-card');
  const captionEl = document.getElementById('selectedLookCaption');
  const getLookBtn = document.getElementById('getThisLookBtn');

  let activeLookName = 'Look 01 — Structured Mini & Tall Boots';
  let activeLookPrice = '364';

  modelCards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      activeLookName = card.dataset.look;
      activeLookPrice = card.dataset.total;
      if (captionEl) {
        captionEl.textContent = `${activeLookName} ($${activeLookPrice})`;
      }
    });

    card.addEventListener('click', () => {
      addToCart(card.dataset.look, card.dataset.total);
    });
  });

  if (getLookBtn) {
    getLookBtn.addEventListener('click', () => {
      addToCart(activeLookName, activeLookPrice);
    });
  }

  // =========================================================
  // 7. 3D-ПАРАЛАКС НА ГОЛОВНОМУ БАНЕРІ (HERO)
  // =========================================================
  const heroSection = document.getElementById('hero');
  const heroGlass = document.querySelector('.hero-glass');

  if (heroSection && heroGlass) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      const moveX = x * -36;
      const moveY = y * -24;

      heroGlass.style.transform = `translate(calc(-50% + ${moveX}px), ${moveY}px)`;
    });

    heroSection.addEventListener('mouseleave', () => {
      heroGlass.style.transform = 'translate(-50%, 0)';
    });
  }

  // =========================================================
  // 8. СКРОЛ-АНІМАЦІЇ AOS (БЕЗ БЛОКУВАННЯ РЕНДЕРУ)
  // =========================================================
  if (typeof AOS !== 'undefined') {
    try {
      AOS.init({
        duration: 700,
        easing: 'ease-out-cubic',
        once: true,
        offset: 60,
        disableMutationObserver: true,
      });
    } catch (e) {}
  }

  // =========================================================
  // 9. ВЕКТОРНА АНІМАЦІЯ LOTTIE
  // =========================================================
  const lottieContainer = document.getElementById('lottieAccent');
  if (lottieContainer && typeof lottie !== 'undefined') {
    try {
      const noiraPulseData = {
        v: '5.7.4',
        fr: 30,
        ip: 0,
        op: 60,
        w: 60,
        h: 60,
        nm: 'NOIRA Pulse',
        ddd: 0,
        assets: [],
        layers: [
          {
            ddd: 0,
            ind: 1,
            ty: 4,
            nm: 'Square',
            sr: 1,
            ks: {
              o: { a: 1, k: [{ t: 0, s: [40] }, { t: 30, s: [100] }, { t: 60, s: [40] }] },
              r: { a: 1, k: [{ t: 0, s: [0] }, { t: 60, s: [90] }] },
              p: { a: 0, k: [30, 30, 0] },
              a: { a: 0, k: [0, 0, 0] },
              s: { a: 1, k: [{ t: 0, s: [80, 80, 100] }, { t: 30, s: [105, 105, 100] }, { t: 60, s: [80, 80, 100] }] },
            },
            shapes: [
              { ty: 'rc', d: 1, s: { a: 0, k: [22, 22] }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 0 }, nm: 'Rect' },
              { ty: 'st', c: { a: 0, k: [0.45, 0.45, 0.45, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 2 }, nm: 'Stroke' },
            ],
            ip: 0,
            op: 60,
            st: 0,
          },
        ],
      };

      lottie.loadAnimation({
        container: lottieContainer,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        animationData: noiraPulseData,
      });
    } catch (e) {}
  }
});
