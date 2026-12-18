/* =========================================================
   Hash Router & Navigation Shell: จัดการเส้นทางและสิทธิ์หน้าจอ
   ========================================================= */
(function (global) {
  'use strict';

  var state = global.ShopApp.state;
  var mockData = global.ShopApp.mockData;

  function parseHash() {
    var raw = global.location.hash || '#/';
    var cleaned = raw.replace(/^#/, '');
    var parts = cleaned.split('?');
    var path = parts[0] || '/';
    if (!path.startsWith('/')) path = '/' + path;
    var query = new URLSearchParams(parts[1] || '');
    return { path: path, query: query };
  }

  function navigate(hashPath) {
    if (!hashPath.startsWith('#')) {
      hashPath = '#' + hashPath;
    }
    if (global.location.hash === hashPath) {
      renderCurrentRoute();
    } else {
      global.location.hash = hashPath;
    }
  }

  function showToast(message, variant) {
    var region = document.getElementById('toast-region');
    if (!region) return;
    var toast = document.createElement('div');
    toast.className = 'toast' + (variant ? ' toast--' + variant : '');
    toast.textContent = message;
    region.appendChild(toast);
    setTimeout(function () {
      toast.remove();
    }, 3400);
  }

  function openModal(options) {
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.hidden = false;
    root.innerHTML =
      '<div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '  <h2 id="modal-title" class="page-section-title">' + state.escapeHtml(options.title) + '</h2>' +
      '  <div class="text-sm text-secondary">' + options.bodyHtml + '</div>' +
      '  <div class="modal-dialog__actions" id="modal-actions"></div>' +
      '</div>';

    var actionsEl = document.getElementById('modal-actions');
    (options.actions || []).forEach(function (act) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn ' + (act.className || 'btn--secondary');
      btn.textContent = act.label;
      btn.addEventListener('click', function () {
        if (act.onClick) {
          var keepOpen = act.onClick(closeModal);
          if (keepOpen === true) return;
        }
        closeModal();
      });
      actionsEl.appendChild(btn);
    });
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.hidden = true;
    root.innerHTML = '';
  }

  function toggleDrawer(forceOpen) {
    var drawer = document.getElementById('app-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    if (!drawer || !backdrop) return;
    var shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', shouldOpen);
    drawer.setAttribute('aria-hidden', shouldOpen ? 'false' : 'true');
    backdrop.hidden = !shouldOpen;
  }

  function getStatusBadgeHtml(status) {
    var map = {
      'รอชำระเงิน': { cls: 'status-badge--unpaid', icon: '⏳' },
      'รอตรวจสอบ': { cls: 'status-badge--checking', icon: '🔍' },
      'กำลังเตรียมสินค้า': { cls: 'status-badge--preparing', icon: '📦' },
      'จัดส่งแล้ว': { cls: 'status-badge--shipped', icon: '🚚' },
      'สำเร็จ': { cls: 'status-badge--completed', icon: '✓' }
    };
    var info = map[status] || { cls: 'status-badge--checking', icon: '•' };
    return '<span class="status-badge ' + info.cls + '"><span aria-hidden="true">' + info.icon + '</span> ' + state.escapeHtml(status) + '</span>';
  }

  function renderHeaderAndNav(routeInfo) {
    var headerEl = document.getElementById('app-header');
    var drawerEl = document.getElementById('app-drawer');
    var bottomNavEl = document.getElementById('bottom-nav');
    var mainEl = document.getElementById('main-content');
    var user = state.data.currentUser;
    var cartCount = state.getCartCount();
    var isAdminRoute = routeInfo.path.startsWith('/admin');

    // ส่วนหัว Header ตาม Wireframe
    var leftHtml = '';
    if (routeInfo.showBack) {
      leftHtml =
        '<button type="button" class="icon-btn" id="btn-header-back" aria-label="ย้อนกลับ">← กลับ</button>' +
        '<h1 class="app-header__title">' + state.escapeHtml(routeInfo.title) + '</h1>';
    } else {
      leftHtml =
        '<button type="button" class="icon-btn" id="btn-open-drawer" aria-label="เปิดเมนู">☰</button>' +
        '<h1 class="app-header__title">' + state.escapeHtml(isAdminRoute ? 'ระบบผู้ดูแล' : mockData.STORE_CONFIG.storeName) + '</h1>';
    }

    var desktopNavHtml = '';
    if (isAdminRoute && state.isAdmin()) {
      desktopNavHtml =
        '<nav class="app-header__desktop-nav" aria-label="เมนูผู้ดูแลระบบ">' +
        '  <a class="nav-pill ' + (routeInfo.path === '/admin' ? 'is-active' : '') + '" href="#/admin">แดชบอร์ด</a>' +
        '  <a class="nav-pill ' + (routeInfo.path.startsWith('/admin/products') ? 'is-active' : '') + '" href="#/admin/products">จัดการสินค้า</a>' +
        '  <a class="nav-pill ' + (routeInfo.path.startsWith('/admin/orders') ? 'is-active' : '') + '" href="#/admin/orders">จัดการคำสั่งซื้อ</a>' +
        '</nav>';
    } else {
      desktopNavHtml =
        '<nav class="app-header__desktop-nav" aria-label="เมนูลูกค้า">' +
        '  <a class="nav-pill ' + (routeInfo.path === '/' ? 'is-active' : '') + '" href="#/">หน้าร้านค้า</a>' +
        '  <a class="nav-pill ' + (routeInfo.path.startsWith('/orders') ? 'is-active' : '') + '" href="#/orders">คำสั่งซื้อของฉัน</a>' +
        '  <a class="nav-pill ' + (routeInfo.path === '/account' || routeInfo.path === '/login' || routeInfo.path === '/register' ? 'is-active' : '') + '" href="#/' + (user ? 'account' : 'login') + '">' +
        (user ? state.escapeHtml(user.username) : 'เข้าสู่ระบบ') + '</a>' +
        '</nav>';
    }

    var rightHtml = '';
    if (isAdminRoute && state.isAdmin()) {
      rightHtml =
        '<button type="button" class="btn btn--sm btn--secondary" id="btn-header-logout">ออกจากระบบ</button>';
    } else {
      rightHtml =
        '<a href="#/cart" class="cart-pill" aria-label="ตะกร้าสินค้า ' + cartCount + ' ชิ้น">' +
        '  <span aria-hidden="true">🛒</span>' +
        '  <span>(' + cartCount + ')</span>' +
        '</a>';
    }

    headerEl.innerHTML =
      '<div class="app-header__inner">' +
      '  <div class="app-header__left">' + leftHtml + '</div>' +
      desktopNavHtml +
      '  <div class="app-header__actions">' + rightHtml + '</div>' +
      '</div>';

    // เมนู Drawer ด้านข้าง (ใช้ได้ทั้งมือถือและเดสก์ท็อป)
    var drawerLinks = '';
    if (state.isAdmin()) {
      drawerLinks +=
        '<div class="text-xs text-muted fw-600 mb-2" style="padding:0 12px;">เมนูผู้ดูแลระบบ</div>' +
        '<a href="#/admin" class="drawer__link ' + (routeInfo.path === '/admin' ? 'is-active' : '') + '">แดชบอร์ดผู้ดูแล</a>' +
        '<a href="#/admin/products" class="drawer__link ' + (routeInfo.path.startsWith('/admin/products') ? 'is-active' : '') + '">จัดการสินค้า</a>' +
        '<a href="#/admin/orders" class="drawer__link ' + (routeInfo.path.startsWith('/admin/orders') ? 'is-active' : '') + '">จัดการคำสั่งซื้อ / ตรวจชำระเงิน</a>' +
        '<hr class="drawer__divider">';
    }
    drawerLinks +=
      '<div class="text-xs text-muted fw-600 mb-2" style="padding:0 12px;">หน้าร้านค้า (ลูกค้า)</div>' +
      '<a href="#/" class="drawer__link ' + (routeInfo.path === '/' ? 'is-active' : '') + '">หน้าแรก / สินค้าทั้งหมด</a>' +
      '<a href="#/cart" class="drawer__link ' + (routeInfo.path === '/cart' ? 'is-active' : '') + '">ตะกร้าสินค้า (' + cartCount + ')</a>' +
      '<a href="#/orders" class="drawer__link ' + (routeInfo.path.startsWith('/orders') ? 'is-active' : '') + '">คำสั่งซื้อของฉัน</a>' +
      (user
        ? '<a href="#/account" class="drawer__link ' + (routeInfo.path === '/account' ? 'is-active' : '') + '">บัญชีของฉัน (' + state.escapeHtml(user.username) + ')</a>' +
          '<button type="button" class="drawer__link text-danger" id="btn-drawer-logout">ออกจากระบบ</button>'
        : '<a href="#/login" class="drawer__link ' + (routeInfo.path === '/login' ? 'is-active' : '') + '">เข้าสู่ระบบ</a>' +
          '<a href="#/register" class="drawer__link ' + (routeInfo.path === '/register' ? 'is-active' : '') + '">สมัครสมาชิก</a>') +
      '<hr class="drawer__divider">' +
      '<button type="button" class="drawer__link text-secondary" id="btn-reset-demo">รีเซ็ตข้อมูลจำลองเริ่มต้น</button>';

    drawerEl.innerHTML =
      '<div class="drawer__head">' +
      '  <div>' +
      '    <div class="fw-700">' + state.escapeHtml(mockData.STORE_CONFIG.storeName) + '</div>' +
      '    <div class="text-xs text-muted">' + (user ? state.escapeHtml(user.fullName) : 'ผู้เยี่ยมชม (Guest)') + '</div>' +
      '  </div>' +
      '  <button type="button" class="icon-btn" id="btn-close-drawer" aria-label="ปิดเมนู">✕</button>' +
      '</div>' +
      '<div class="drawer__body">' + drawerLinks + '</div>';

    // Bottom Nav สำหรับมือถือฝั่งลูกค้าตาม Wireframe 5.1
    if (isAdminRoute && state.isAdmin()) {
      bottomNavEl.hidden = true;
      mainEl.classList.add('app-main--no-bottom-nav');
    } else {
      bottomNavEl.hidden = false;
      mainEl.classList.remove('app-main--no-bottom-nav');
      bottomNavEl.innerHTML =
        '<a href="#/" class="bottom-nav__item ' + (routeInfo.path === '/' ? 'is-active' : '') + '">' +
        '  <span aria-hidden="true">🏠</span><span>หน้าแรก</span>' +
        '</a>' +
        '<a href="#/shop" class="bottom-nav__item ' + (routeInfo.path === '/shop' ? 'is-active' : '') + '">' +
        '  <span aria-hidden="true">🛍️</span><span>สินค้า</span>' +
        '</a>' +
        '<a href="#/cart" class="bottom-nav__item ' + (routeInfo.path === '/cart' ? 'is-active' : '') + '">' +
        '  <span aria-hidden="true">🛒</span><span>ตะกร้า</span>' +
        (cartCount > 0 ? '<span class="bottom-nav__badge">' + cartCount + '</span>' : '') +
        '</a>' +
        '<a href="#/orders" class="bottom-nav__item ' + (routeInfo.path.startsWith('/orders') ? 'is-active' : '') + '">' +
        '  <span aria-hidden="true">📋</span><span>คำสั่งซื้อ</span>' +
        '</a>' +
        '<a href="#/' + (user ? 'account' : 'login') + '" class="bottom-nav__item ' + (routeInfo.path === '/account' || routeInfo.path === '/login' ? 'is-active' : '') + '">' +
        '  <span aria-hidden="true">👤</span><span>บัญชี</span>' +
        '</a>';
    }

    // Bind Header & Drawer events
    var openBtn = document.getElementById('btn-open-drawer');
    if (openBtn) openBtn.addEventListener('click', function () { toggleDrawer(true); });

    var closeBtn = document.getElementById('btn-close-drawer');
    if (closeBtn) closeBtn.addEventListener('click', function () { toggleDrawer(false); });

    var backBtn = document.getElementById('btn-header-back');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        if (routeInfo.backTo) {
          navigate(routeInfo.backTo);
        } else {
          global.history.back();
        }
      });
    }

    var logoutBtns = [document.getElementById('btn-header-logout'), document.getElementById('btn-drawer-logout')];
    logoutBtns.forEach(function (btn) {
      if (btn) {
        btn.addEventListener('click', function () {
          state.logoutDemo();
          toggleDrawer(false);
          showToast('ออกจากระบบจำลองแล้ว', 'demo');
          navigate('#/');
        });
      }
    });

    var resetBtn = document.getElementById('btn-reset-demo');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        toggleDrawer(false);
        state.resetDemoData();
        showToast('รีเซ็ตข้อมูลจำลองกลับเป็นค่าเริ่มต้นแล้ว', 'demo');
        navigate('#/');
      });
    }

    drawerEl.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { toggleDrawer(false); });
    });
  }

  function renderCurrentRoute() {
    var parsed = parseHash();
    var path = parsed.path;
    var query = parsed.query;
    var customerViews = global.ShopApp.customerViews;
    var adminViews = global.ShopApp.adminViews;
    var mainEl = document.getElementById('main-content');

    var routeMeta = { path: path, title: mockData.STORE_CONFIG.storeName, showBack: false, backTo: '#/' };
    var viewHandler = null;

    // จับคู่เส้นทางฝั่งลูกค้า (Wireframe 5.1 – 5.8)
    if (path === '/' || path === '/shop') {
      routeMeta = { path: path, title: mockData.STORE_CONFIG.storeName, showBack: false };
      viewHandler = function () { customerViews.renderStorefront(mainEl, path === '/shop'); };
    } else if (/^\/product\/([^/]+)$/.test(path)) {
      var prodId = decodeURIComponent(RegExp.$1);
      routeMeta = { path: path, title: 'รายละเอียดสินค้า', showBack: true, backTo: '#/' };
      viewHandler = function () { customerViews.renderProductDetail(mainEl, prodId); };
    } else if (path === '/cart') {
      routeMeta = { path: path, title: 'ตะกร้าสินค้า', showBack: true, backTo: '#/' };
      viewHandler = function () { customerViews.renderCart(mainEl); };
    } else if (path === '/login') {
      routeMeta = { path: path, title: 'เข้าสู่ระบบ', showBack: true, backTo: '#/' };
      viewHandler = function () { customerViews.renderLogin(mainEl, query.get('redirect')); };
    } else if (path === '/register') {
      routeMeta = { path: path, title: 'สมัครสมาชิก', showBack: true, backTo: '#/login' };
      viewHandler = function () { customerViews.renderRegister(mainEl); };
    } else if (path === '/account') {
      routeMeta = { path: path, title: 'บัญชีของฉัน', showBack: false };
      viewHandler = function () { customerViews.renderAccount(mainEl); };
    } else if (path === '/checkout') {
      routeMeta = { path: path, title: 'ตรวจสอบคำสั่งซื้อ', showBack: true, backTo: '#/cart' };
      viewHandler = function () { customerViews.renderCheckout(mainEl); };
    } else if (/^\/order-confirm\/([^/]+)$/.test(path)) {
      var confirmOrderId = decodeURIComponent(RegExp.$1);
      routeMeta = { path: path, title: 'ตัวอย่างคำสั่งซื้อ', showBack: false };
      viewHandler = function () { customerViews.renderOrderConfirm(mainEl, confirmOrderId); };
    } else if (/^\/payment\/([^/]+)$/.test(path)) {
      var payOrderId = decodeURIComponent(RegExp.$1);
      routeMeta = { path: path, title: 'แจ้งชำระเงิน', showBack: true, backTo: '#/orders/' + encodeURIComponent(payOrderId) };
      viewHandler = function () { customerViews.renderPaymentForm(mainEl, payOrderId); };
    } else if (path === '/orders') {
      routeMeta = { path: path, title: 'คำสั่งซื้อของฉัน', showBack: true, backTo: '#/' };
      viewHandler = function () { customerViews.renderCustomerOrders(mainEl); };
    } else if (/^\/orders\/([^/]+)$/.test(path)) {
      var custOrderId = decodeURIComponent(RegExp.$1);
      routeMeta = { path: path, title: 'รายละเอียดคำสั่งซื้อ', showBack: true, backTo: '#/orders' };
      viewHandler = function () { customerViews.renderCustomerOrderDetail(mainEl, custOrderId); };
    }
    // จับคู่เส้นทางฝั่งผู้ดูแลระบบ (Wireframe 5.9 – 5.13) พร้อม Role Guard
    else if (path === '/admin') {
      routeMeta = { path: path, title: 'แดชบอร์ดผู้ดูแล', showBack: false };
      viewHandler = function () { adminViews.renderDashboard(mainEl); };
    } else if (path === '/admin/products') {
      routeMeta = { path: path, title: 'จัดการสินค้า', showBack: true, backTo: '#/admin' };
      viewHandler = function () { adminViews.renderProductList(mainEl); };
    } else if (path === '/admin/products/new') {
      routeMeta = { path: path, title: 'เพิ่มสินค้า', showBack: true, backTo: '#/admin/products' };
      viewHandler = function () { adminViews.renderProductForm(mainEl, null); };
    } else if (/^\/admin\/products\/([^/]+)\/edit$/.test(path)) {
      var editProdId = decodeURIComponent(RegExp.$1);
      routeMeta = { path: path, title: 'แก้ไขสินค้า', showBack: true, backTo: '#/admin/products' };
      viewHandler = function () { adminViews.renderProductForm(mainEl, editProdId); };
    } else if (path === '/admin/orders') {
      routeMeta = { path: path, title: 'จัดการคำสั่งซื้อ', showBack: true, backTo: '#/admin' };
      viewHandler = function () { adminViews.renderOrderList(mainEl); };
    } else if (/^\/admin\/orders\/([^/]+)$/.test(path)) {
      var adminOrderId = decodeURIComponent(RegExp.$1);
      routeMeta = { path: path, title: 'รายละเอียดคำสั่งซื้อ', showBack: true, backTo: '#/admin/orders' };
      viewHandler = function () { adminViews.renderOrderDetail(mainEl, adminOrderId); };
    } else {
      routeMeta = { path: path, title: 'ไม่พบหน้าจอ', showBack: true, backTo: '#/' };
      viewHandler = function () {
        mainEl.innerHTML =
          '<div class="empty-state">' +
          '  <h2>ไม่พบหน้าที่ต้องการ</h2>' +
          '  <p class="text-secondary text-sm">เส้นทาง "' + state.escapeHtml(path) + '" ไม่มีอยู่ในระบบตัวอย่าง</p>' +
          '  <a href="#/" class="btn btn--primary mt-3">กลับหน้าแรก</a>' +
          '</div>';
      };
    }

    renderHeaderAndNav(routeMeta);
    viewHandler();
    global.scrollTo(0, 0);
  }

  global.ShopApp = global.ShopApp || {};
  global.ShopApp.router = {
    navigate: navigate,
    renderCurrentRoute: renderCurrentRoute,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    toggleDrawer: toggleDrawer,
    getStatusBadgeHtml: getStatusBadgeHtml
  };
})(window);
