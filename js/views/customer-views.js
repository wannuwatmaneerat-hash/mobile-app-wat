/* =========================================================
   Customer Views: หน้าจอฝั่งลูกค้าตาม Wireframe 5.1 – 5.8 + บัญชี
   ========================================================= */
(function (global) {
  'use strict';

  var state = global.ShopApp.state;
  var mockData = global.ShopApp.mockData;
  var validation = global.ShopApp.validation;

  function router() {
    return global.ShopApp.router;
  }

  function renderGuestGate(mainEl, title, targetHash) {
    mainEl.innerHTML =
      '<div class="card auth-container">' +
      '  <h2 class="page-section-title">' + state.escapeHtml(title) + '</h2>' +
      '  <div class="alert alert--info mb-4">' +
      '    <strong>กรุณาเข้าสู่ระบบก่อนดำเนินการ</strong>' +
      '    <span>ตามข้อกำหนดระบบ ลูกค้าต้องเข้าสู่ระบบก่อนสร้างคำสั่งซื้อ แจ้งชำระเงิน หรือดูรายการคำสั่งซื้อของตนเอง</span>' +
      '  </div>' +
      '  <div class="stack">' +
      '    <a href="#/login?redirect=' + encodeURIComponent(targetHash) + '" class="btn btn--primary btn--full">ไปหน้าเข้าสู่ระบบ</a>' +
      '    <a href="#/register" class="btn btn--secondary btn--full">สมัครสมาชิก (โหมดตัวอย่าง)</a>' +
      '  </div>' +
      '</div>';
  }

  /* ----- 5.1 หน้าร้านค้า/รายการสินค้า (Bento Grid Layout) ----- */
  function renderStorefront(mainEl, focusSearch) {
    var categories = ['ทั้งหมด', 'อุปกรณ์ไอที', 'เครื่องเขียน'];
    var totalAvailable = state.data.products.filter(function (p) { return p.stock > 0; }).length;
    var cartCount = state.getCartCount();

    function getFilteredProducts() {
      var searchVal = state.data.searchQuery;
      var catVal = state.data.categoryFilter;
      return state.data.products.filter(function (p) {
        var matchCat = catVal === 'ทั้งหมด' || p.category === catVal;
        var q = searchVal.trim().toLowerCase();
        var matchQ = !q || p.name.toLowerCase().indexOf(q) !== -1 || p.description.toLowerCase().indexOf(q) !== -1;
        return matchCat && matchQ;
      });
    }

    function renderGridOnly() {
      var filtered = getFilteredProducts();
      var countEl = document.getElementById('store-product-count');
      var gridEl = document.getElementById('store-product-grid');
      if (countEl) countEl.textContent = 'สินค้าทั้งหมด (' + filtered.length + ')';
      if (!gridEl) return;

      gridEl.innerHTML = filtered.length
        ? filtered.map(function (p, idx) {
            var isFeatured = idx === 0 && filtered.length >= 3 && state.data.categoryFilter === 'ทั้งหมด' && !state.data.searchQuery;
            var delayClass = 'bento-delay-' + ((idx % 4) + 1);
            var stockText = p.stock > 0
              ? 'คงเหลือ ' + p.stock + ' ชิ้น'
              : '<span class="text-danger fw-600">สินค้าหมดชั่วคราว</span>';
            return (
              '<article class="product-card bento-animate ' + delayClass + (isFeatured ? ' product-card--featured' : '') + '">' +
              '  <div class="product-card__media">' +
              '    <span class="product-card__badge">' + (isFeatured ? '★ แนะนำ' : state.escapeHtml(p.category)) + '</span>' +
              '    <img src="' + state.escapeHtml(p.image) + '" alt="' + state.escapeHtml(p.name) + '" loading="lazy">' +
              '  </div>' +
              '  <div class="product-card__body">' +
              '    <div class="text-xs text-muted">' + state.escapeHtml(p.category) + '</div>' +
              '    <h3 class="product-card__title">' + state.escapeHtml(p.name) + '</h3>' +
              (isFeatured ? '<p class="text-xs text-secondary" style="margin:0;">' + state.escapeHtml(p.description) + '</p>' : '') +
              '    <div class="product-card__price">' + state.formatCurrency(p.price) + '</div>' +
              '    <div class="product-card__stock">' + stockText + '</div>' +
              '    <div class="product-card__footer">' +
              '      <a href="#/product/' + encodeURIComponent(p.id) + '" class="btn btn--primary btn--sm btn--full">ดูสินค้า</a>' +
              '    </div>' +
              '  </div>' +
              '</article>'
            );
          }).join('')
        : '<div class="empty-state" style="grid-column:1/-1;"><p class="fw-600">ไม่พบสินค้าที่ตรงกับคำค้นหา</p><button type="button" class="btn btn--secondary mt-2" id="btn-clear-search">ล้างตัวกรอง</button></div>';

      var clearBtn = document.getElementById('btn-clear-search');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          state.data.searchQuery = '';
          state.data.categoryFilter = 'ทั้งหมด';
          renderStorefront(mainEl, false);
        });
      }
    }

    var chipsHtml = categories.map(function (c) {
      return '<button type="button" class="chip ' + (state.data.categoryFilter === c ? 'is-active' : '') + '" data-cat="' + state.escapeHtml(c) + '">' + state.escapeHtml(c) + '</button>';
    }).join('');

    mainEl.innerHTML =
      '<section class="bento-grid mb-4" aria-label="ภาพรวมร้านค้าและการค้นหา">' +
      '  <div class="bento-tile bento-tile--mint bento-col-7 bento-animate">' +
      '    <div class="row-between mb-2">' +
      '      <span class="bento-stat-pill">🌿 ' + state.escapeHtml(mockData.STORE_CONFIG.storeSubtitle) + '</span>' +
      '      <span class="text-xs text-muted">Mock Data</span>' +
      '    </div>' +
      '    <h2 class="page-section-title" style="margin-bottom:var(--space-3);">ค้นหาและเลือกสินค้าออนไลน์</h2>' +
      '    <div class="search-bar" style="margin-bottom:var(--space-3);">' +
      '      <label for="store-search" class="sr-only">ค้นหาสินค้า</label>' +
      '      <input id="store-search" type="search" class="form-control" placeholder="ค้นหาชื่อสินค้า หรือรายละเอียด..." value="' + state.escapeHtml(state.data.searchQuery) + '">' +
      '    </div>' +
      '    <div class="chip-row" role="group" aria-label="หมวดหมู่สินค้า">' + chipsHtml + '</div>' +
      '  </div>' +
      '  <div class="bento-col-5 bento-grid bento-grid--2col-mobile" style="gap:var(--space-3);">' +
      '    <div class="bento-tile bento-tile--emerald bento-col-6 bento-animate bento-delay-1 stack" style="justify-content:space-between;">' +
      '      <span class="text-xs fw-600">พร้อมจัดส่ง</span>' +
      '      <div>' +
      '        <div style="font-size:var(--text-2xl);font-weight:700;">' + totalAvailable + ' รายการ</div>' +
      '        <div class="text-xs">ค่าส่งคงที่ ' + state.formatCurrency(mockData.STORE_CONFIG.fixedShippingFee) + '</div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="bento-tile bento-col-6 bento-animate bento-delay-2 stack" style="justify-content:space-between;">' +
      '      <span class="text-xs text-muted fw-600">ตะกร้าของคุณ</span>' +
      '      <div>' +
      '        <div style="font-size:var(--text-xl);font-weight:700;color:var(--color-primary);">' + cartCount + ' ชิ้น</div>' +
      '        <a href="#/cart" class="btn btn--secondary btn--sm btn--full mt-2">เปิดตะกร้า</a>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</section>' +
      '<section aria-label="รายการสินค้า">' +
      '  <div class="row-between mb-3">' +
      '    <h2 id="store-product-count" class="page-section-title" style="margin:0;">สินค้าทั้งหมด</h2>' +
      '    <span class="text-xs text-muted">คลิก "ดูสินค้า" เพื่อเช็กสต็อก</span>' +
      '  </div>' +
      '  <div id="store-product-grid" class="product-grid"></div>' +
      '</section>';

    renderGridOnly();

    var searchInput = document.getElementById('store-search');
    if (searchInput) {
      if (focusSearch) searchInput.focus();
      searchInput.addEventListener('input', function (e) {
        state.data.searchQuery = e.target.value;
        renderGridOnly();
      });
    }

    mainEl.querySelectorAll('[data-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.data.categoryFilter = btn.getAttribute('data-cat');
        mainEl.querySelectorAll('[data-cat]').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-cat') === state.data.categoryFilter);
        });
        renderGridOnly();
      });
    });
  }

  /* ----- 5.2 หน้ารายละเอียดสินค้า (Bento Layout) ----- */
  function renderProductDetail(mainEl, productId) {
    var product = state.getProductById(productId);
    if (!product) {
      mainEl.innerHTML =
        '<div class="empty-state bento-animate">' +
        '  <h2>ไม่พบข้อมูลสินค้า</h2>' +
        '  <a href="#/" class="btn btn--primary mt-3">กลับหน้าร้านค้า</a>' +
        '</div>';
      return;
    }

    var qty = product.stock > 0 ? 1 : 0;
    mainEl.innerHTML =
      '<div class="two-col-layout two-col-layout--equal">' +
      '  <div class="bento-tile bento-tile--mint bento-animate card--compact">' +
      '    <div class="product-card__media" style="border-radius:var(--radius-lg);">' +
      '      <span class="product-card__badge">' + state.escapeHtml(product.category) + '</span>' +
      '      <img src="' + state.escapeHtml(product.image) + '" alt="' + state.escapeHtml(product.name) + '">' +
      '    </div>' +
      '  </div>' +
      '  <div class="stack">' +
      '    <div class="bento-tile bento-animate bento-delay-1 stack">' +
      '      <div>' +
      '        <span class="bento-stat-pill">' + state.escapeHtml(product.category) + '</span>' +
      '        <h2 class="page-section-title mt-2" style="margin-bottom:6px;">' + state.escapeHtml(product.name) + '</h2>' +
      '        <div style="font-size:var(--text-2xl);font-weight:700;color:var(--color-primary);">' + state.formatCurrency(product.price) + '</div>' +
      '      </div>' +
      '      <p class="text-secondary text-sm" style="margin:0;">' + state.escapeHtml(product.description) + '</p>' +
      '      <div class="text-sm">' +
      '        สถานะคลังตัวอย่าง: ' +
      (product.stock > 0
        ? '<strong class="text-success">คงเหลือ ' + product.stock + ' ชิ้น</strong>'
        : '<strong class="text-danger">สินค้าหมด (0 ชิ้น)</strong>') +
      '      </div>' +
      '    </div>' +
      '    <div class="bento-tile bento-tile--mint bento-animate bento-delay-2 stack">' +
      '      <div>' +
      '        <div class="form-label mb-2">จำนวน</div>' +
      '        <div class="stepper">' +
      '          <button type="button" class="stepper__btn" id="qty-minus" aria-label="ลดจำนวน" ' + (product.stock <= 0 ? 'disabled' : '') + '>-</button>' +
      '          <span class="stepper__value" id="qty-display" aria-live="polite">' + qty + '</span>' +
      '          <button type="button" class="stepper__btn" id="qty-plus" aria-label="เพิ่มจำนวน" ' + (product.stock <= 0 ? 'disabled' : '') + '>+</button>' +
      '        </div>' +
      '        <div id="detail-qty-error" class="form-error mt-2"></div>' +
      '      </div>' +
      '      <button type="button" class="btn btn--primary btn--full" id="btn-add-cart" ' + (product.stock <= 0 ? 'disabled' : '') + '>' +
      (product.stock > 0 ? 'เพิ่มลงตะกร้า' : 'สินค้าหมดชั่วคราว') +
      '      </button>' +
      '      <a href="#/cart" class="btn btn--secondary btn--full">ดูตะกร้าสินค้า</a>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var qtyDisplay = document.getElementById('qty-display');
    var qtyErr = document.getElementById('detail-qty-error');
    var minusBtn = document.getElementById('qty-minus');
    var plusBtn = document.getElementById('qty-plus');
    var addBtn = document.getElementById('btn-add-cart');

    if (minusBtn) {
      minusBtn.addEventListener('click', function () {
        qtyErr.textContent = '';
        if (qty > 1) {
          qty -= 1;
          qtyDisplay.textContent = String(qty);
        }
      });
    }
    if (plusBtn) {
      plusBtn.addEventListener('click', function () {
        qtyErr.textContent = '';
        if (qty < product.stock) {
          qty += 1;
          qtyDisplay.textContent = String(qty);
        } else {
          qtyErr.textContent = 'ไม่สามารถเลือกเกินจำนวนคงเหลือ (' + product.stock + ' ชิ้น)';
        }
      });
    }
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        var result = state.addToCart(product.id, qty);
        if (!result.ok) {
          qtyErr.textContent = result.message;
          return;
        }
        router().showToast(result.message + ' (ในหน่วยความจำชั่วคราว)', 'demo');
        router().renderCurrentRoute();
      });
    }
  }

  /* ----- 5.3 หน้าตะกร้าสินค้า ----- */
  function renderCart(mainEl) {
    var items = state.getCartDetailedItems();
    var subtotal = state.getCartSubtotal();

    if (items.length === 0) {
      mainEl.innerHTML =
        '<div class="empty-state">' +
        '  <h2>ตะกร้าสินค้ายังว่างอยู่</h2>' +
        '  <p class="text-sm text-secondary">เลือกสินค้าจากหน้าร้านค้าเพื่อทดลองสร้างคำสั่งซื้อ</p>' +
        '  <a href="#/" class="btn btn--primary mt-3">เลือกดูสินค้า</a>' +
        '</div>';
      return;
    }

    var listHtml = items.map(function (item) {
      return (
        '<div class="card card--compact line-item">' +
        '  <div class="line-item__thumb"><img src="' + state.escapeHtml(item.image) + '" alt="' + state.escapeHtml(item.name) + '"></div>' +
        '  <div class="line-item__info">' +
        '    <div class="fw-600 text-sm">' + state.escapeHtml(item.name) + '</div>' +
        '    <div class="text-sm text-secondary">' + state.formatCurrency(item.price) + ' / ชิ้น (คงเหลือ ' + item.stock + ')</div>' +
        '    <div class="row-between mt-2">' +
        '      <div class="stepper">' +
        '        <button type="button" class="stepper__btn" data-cart-minus="' + state.escapeHtml(item.productId) + '" aria-label="ลดจำนวน">-</button>' +
        '        <span class="stepper__value">' + item.qty + '</span>' +
        '        <button type="button" class="stepper__btn" data-cart-plus="' + state.escapeHtml(item.productId) + '" aria-label="เพิ่มจำนวน">+</button>' +
        '      </div>' +
        '      <button type="button" class="btn btn--sm btn--danger" data-cart-remove="' + state.escapeHtml(item.productId) + '">ลบ</button>' +
        '    </div>' +
        '    <div class="text-sm fw-700 mt-2">รวมรายการ: ' + state.formatCurrency(item.lineTotal) + '</div>' +
        '  </div>' +
        '</div>'
      );
    }).join('');

    mainEl.innerHTML =
      '<div class="two-col-layout">' +
      '  <div class="stack bento-animate">' +
      '    <h2 class="page-section-title" style="margin:0;">สินค้าในตะกร้า (' + state.getCartCount() + ' ชิ้น)</h2>' +
      listHtml +
      '  </div>' +
      '  <div class="bento-tile bento-tile--mint bento-animate bento-delay-1 stack">' +
      '    <h3 class="page-section-title" style="margin:0;">สรุปยอดตะกร้า</h3>' +
      '    <div class="summary-row"><span>ยอดรวมสินค้า</span><strong>' + state.formatCurrency(subtotal) + '</strong></div>' +
      '    <div class="text-xs text-muted">ค่าจัดส่งและยอดชำระสุทธิจะแสดงให้ตรวจสอบในขั้นตอนถัดไป</div>' +
      '    <div id="cart-stock-error" class="form-error"></div>' +
      '    <button type="button" class="btn btn--primary btn--full" id="btn-proceed-checkout">ดำเนินการต่อ</button>' +
      '    <a href="#/" class="btn btn--secondary btn--full">เลือกสินค้าเพิ่มเติม</a>' +
      '  </div>' +
      '</div>';

    mainEl.querySelectorAll('[data-cart-minus]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-cart-minus');
        var found = state.data.cart.find(function (c) { return c.productId === pid; });
        if (found) {
          state.updateCartQty(pid, found.qty - 1);
          router().renderCurrentRoute();
        }
      });
    });

    mainEl.querySelectorAll('[data-cart-plus]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-cart-plus');
        var found = state.data.cart.find(function (c) { return c.productId === pid; });
        if (found) {
          var res = state.updateCartQty(pid, found.qty + 1);
          if (!res.ok) router().showToast(res.message, 'danger');
          router().renderCurrentRoute();
        }
      });
    });

    mainEl.querySelectorAll('[data-cart-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.removeFromCart(btn.getAttribute('data-cart-remove'));
        router().showToast('นำสินค้าออกจากตะกร้าตัวอย่างแล้ว', 'demo');
        router().renderCurrentRoute();
      });
    });

    document.getElementById('btn-proceed-checkout').addEventListener('click', function () {
      var stockCheck = state.validateCartStock();
      if (!stockCheck.ok) {
        document.getElementById('cart-stock-error').textContent = stockCheck.message;
        return;
      }
      if (!state.isLoggedIn()) {
        router().showToast('กรุณาเข้าสู่ระบบก่อนตรวจสอบคำสั่งซื้อ', 'demo');
        router().navigate('#/login?redirect=/checkout');
        return;
      }
      router().navigate('#/checkout');
    });
  }

  /* ----- 5.4 หน้าเข้าสู่ระบบ ----- */
  function renderLogin(mainEl, redirectPath) {
    mainEl.innerHTML =
      '<div class="auth-container stack">' +
      '  <div class="card">' +
      '    <div class="text-center mb-4" style="text-align:center;">' +
      '      <div class="text-sm text-muted">' + state.escapeHtml(mockData.STORE_CONFIG.storeName) + '</div>' +
      '      <h2 class="page-section-title mt-2" style="margin:0;">เข้าสู่ระบบ</h2>' +
      '    </div>' +
      '    <div class="alert alert--demo mb-4">' +
      '      <strong>โหมดจำลองสิทธิ์ผู้ใช้ (ไม่มี Backend)</strong>' +
      '      <span>เลือกกรอกบัญชีทดสอบด้านล่างหรือทดสอบ Validation โดยกรอกข้อมูลไม่ครบ/ผิดรูปแบบ</span>' +
      '      <div class="row-between mt-2">' +
      '        <button type="button" class="btn btn--sm btn--secondary" id="btn-fill-customer">กรอกบัญชีลูกค้าตัวอย่าง</button>' +
      '        <button type="button" class="btn btn--sm btn--secondary" id="btn-fill-admin">กรอกบัญชีผู้ดูแลตัวอย่าง</button>' +
      '      </div>' +
      '    </div>' +
      '    <form id="login-form" action="form-handler.php" method="POST" novalidate>' +
      '      <input type="hidden" name="form_type" value="login">' +
      '      <input type="hidden" name="return_hash" id="login-return-hash" value="#/login">' +
      '      <div class="form-group">' +
      '        <label class="form-label" for="login-identifier">อีเมล หรือ ชื่อผู้ใช้ <span class="form-label__req">*</span></label>' +
      '        <input class="form-control" id="login-identifier" name="identifier" type="text" autocomplete="username" placeholder="เช่น customer@example.com">' +
      '        <span class="form-error" data-error-for="identifier"></span>' +
      '      </div>' +
      '      <div class="form-group">' +
      '        <label class="form-label" for="login-password">รหัสผ่าน <span class="form-label__req">*</span></label>' +
      '        <div class="input-with-toggle">' +
      '          <input class="form-control" id="login-password" name="password" type="password" autocomplete="current-password" placeholder="อย่างน้อย 6 ตัวอักษร">' +
      '          <button type="button" class="input-toggle-btn" id="toggle-login-pw">แสดง</button>' +
      '        </div>' +
      '        <span class="form-error" data-error-for="password"></span>' +
      '      </div>' +
      '      <div id="login-form-alert" class="alert alert--danger mb-3" hidden></div>' +
      '      <button type="submit" class="btn btn--primary btn--full">เข้าสู่ระบบ (โหมดจำลอง)</button>' +
      '    </form>' +
      '    <div class="text-sm mt-4" style="text-align:center;">ยังไม่มีบัญชี? <a href="#/register" class="fw-600">สมัครสมาชิก</a></div>' +
      '  </div>' +
      '</div>';

    var form = document.getElementById('login-form');
    validation.bindLiveErrorClear(form);

    document.getElementById('toggle-login-pw').addEventListener('click', function (e) {
      var pwInput = document.getElementById('login-password');
      var isHidden = pwInput.type === 'password';
      pwInput.type = isHidden ? 'text' : 'password';
      e.target.textContent = isHidden ? 'ซ่อน' : 'แสดง';
    });

    document.getElementById('btn-fill-customer').addEventListener('click', function () {
      form.identifier.value = 'customer@example.com';
      form.password.value = 'Password123';
      validation.applyFieldErrors(form, {});
    });

    document.getElementById('btn-fill-admin').addEventListener('click', function () {
      form.identifier.value = 'admin@example.com';
      form.password.value = 'Admin123';
      validation.applyFieldErrors(form, {});
    });

    form.addEventListener('submit', function (e) {
      var alertEl = document.getElementById('login-form-alert');
      alertEl.hidden = true;
      var values = { identifier: form.identifier.value, password: form.password.value };
      var check = validation.validateLogin(values);
      validation.applyFieldErrors(form, check.errors);
      if (!check.valid) {
        e.preventDefault();
        return;
      }

      // ถ้าตรงกับบัญชีตัวอย่าง ให้จำลองสิทธิ์ใน sessionStorage เพื่อให้กลับไปทดสอบหน้าอื่นได้
      var result = state.loginDemo(values.identifier, values.password);
      var returnHashInput = document.getElementById('login-return-hash');
      if (returnHashInput && result.ok) {
        if (result.user.role === 'admin') {
          returnHashInput.value = '#/admin';
        } else if (redirectPath) {
          returnHashInput.value = '#' + redirectPath;
        }
      }
    });
  }

  /* ----- 5.4 หน้าสมัครสมาชิก (เก็บชื่อ-นามสกุล, ชื่อผู้ใช้, อีเมล, เบอร์โทร, รหัสผ่าน, ยืนยันรหัสผ่าน) ----- */
  function renderRegister(mainEl) {
    mainEl.innerHTML =
      '<div class="auth-container">' +
      '  <div class="card">' +
      '    <h2 class="page-section-title">สมัครสมาชิก</h2>' +
      '    <div class="alert alert--demo mb-4">' +
      '      <strong>หมายเหตุการทดสอบ:</strong> แบบฟอร์มนี้ตรวจสอบความถูกต้องของข้อมูลฝั่ง Frontend และสร้างบัญชีจำลองในหน่วยความจำชั่วคราวเท่านั้น (ยังไม่บันทึกลงฐานข้อมูลจริง)' +
      '    </div>' +
      '    <form id="register-form" action="form-handler.php" method="POST" novalidate>' +
      '      <input type="hidden" name="form_type" value="register">' +
      '      <input type="hidden" name="return_hash" value="#/register">' +
      '      <div class="form-group">' +
      '        <label class="form-label" for="reg-fullname">ชื่อ-นามสกุล <span class="form-label__req">*</span></label>' +
      '        <input class="form-control" id="reg-fullname" name="fullName" type="text" placeholder="เช่น สมหญิง รักดี">' +
      '        <span class="form-error" data-error-for="fullName"></span>' +
      '      </div>' +
      '      <div class="form-group">' +
      '        <label class="form-label" for="reg-username">ชื่อผู้ใช้ (Username) <span class="form-label__req">*</span></label>' +
      '        <input class="form-control" id="reg-username" name="username" type="text" placeholder="ภาษาอังกฤษหรือตัวเลข 4-20 ตัว">' +
      '        <span class="form-error" data-error-for="username"></span>' +
      '      </div>' +
      '      <div class="form-group">' +
      '        <label class="form-label" for="reg-email">อีเมล <span class="form-label__req">*</span></label>' +
      '        <input class="form-control" id="reg-email" name="email" type="email" placeholder="name@example.com">' +
      '        <span class="form-error" data-error-for="email"></span>' +
      '      </div>' +
      '      <div class="form-group">' +
      '        <label class="form-label" for="reg-phone">เบอร์โทรศัพท์ <span class="form-label__req">*</span></label>' +
      '        <input class="form-control" id="reg-phone" name="phone" type="tel" placeholder="เช่น 0812345678">' +
      '        <span class="form-error" data-error-for="phone"></span>' +
      '      </div>' +
      '      <div class="form-group">' +
      '        <label class="form-label" for="reg-password">รหัสผ่าน <span class="form-label__req">*</span></label>' +
      '        <input class="form-control" id="reg-password" name="password" type="password" placeholder="อย่างน้อย 6 ตัว มีตัวอักษรและตัวเลข">' +
      '        <span class="form-error" data-error-for="password"></span>' +
      '      </div>' +
      '      <div class="form-group">' +
      '        <label class="form-label" for="reg-confirm">ยืนยันรหัสผ่าน <span class="form-label__req">*</span></label>' +
      '        <input class="form-control" id="reg-confirm" name="confirmPassword" type="password" placeholder="กรอกรหัสผ่านอีกครั้ง">' +
      '        <span class="form-error" data-error-for="confirmPassword"></span>' +
      '      </div>' +
      '      <div id="register-alert" class="alert alert--danger mb-3" hidden></div>' +
      '      <button type="submit" class="btn btn--primary btn--full">ตรวจสอบและจำลองการสมัครสมาชิก</button>' +
      '    </form>' +
      '    <div class="text-sm mt-4" style="text-align:center;">มีบัญชีแล้ว? <a href="#/login" class="fw-600">เข้าสู่ระบบ</a></div>' +
      '  </div>' +
      '</div>';

    var form = document.getElementById('register-form');
    validation.bindLiveErrorClear(form);

    form.addEventListener('submit', function (e) {
      var alertEl = document.getElementById('register-alert');
      alertEl.hidden = true;
      var values = {
        fullName: form.fullName.value,
        username: form.username.value,
        email: form.email.value,
        phone: form.phone.value,
        password: form.password.value,
        confirmPassword: form.confirmPassword.value
      };
      var check = validation.validateRegister(values);
      validation.applyFieldErrors(form, check.errors);
      if (!check.valid) {
        e.preventDefault();
        return;
      }
    });
  }

  /* ----- บัญชีของฉัน (Sitemap 3.1) ----- */
  function renderAccount(mainEl) {
    if (!state.isLoggedIn()) {
      renderGuestGate(mainEl, 'บัญชีของฉัน', '/account');
      return;
    }
    var user = state.data.currentUser;
    mainEl.innerHTML =
      '<div class="auth-container stack">' +
      '  <div class="card stack">' +
      '    <h2 class="page-section-title" style="margin:0;">ข้อมูลบัญชี (โหมดจำลอง)</h2>' +
      '    <div class="text-sm"><strong>ชื่อ-นามสกุล:</strong> ' + state.escapeHtml(user.fullName) + '</div>' +
      '    <div class="text-sm"><strong>ชื่อผู้ใช้:</strong> ' + state.escapeHtml(user.username) + '</div>' +
      '    <div class="text-sm"><strong>อีเมล:</strong> ' + state.escapeHtml(user.email) + '</div>' +
      '    <div class="text-sm"><strong>เบอร์โทรศัพท์:</strong> ' + state.escapeHtml(user.phone) + '</div>' +
      '    <div class="text-sm"><strong>บทบาท:</strong> ' + (user.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'ลูกค้า (Customer)') + '</div>' +
      (user.role === 'admin'
        ? '<a href="#/admin" class="btn btn--primary btn--full">ไปหน้าแดชบอร์ดผู้ดูแล</a>'
        : '<a href="#/orders" class="btn btn--primary btn--full">ดูคำสั่งซื้อของฉัน</a>') +
      '    <button type="button" class="btn btn--danger btn--full" id="btn-account-logout">ออกจากระบบ</button>' +
      '  </div>' +
      '</div>';

    document.getElementById('btn-account-logout').addEventListener('click', function () {
      state.logoutDemo();
      router().showToast('ออกจากระบบจำลองแล้ว', 'demo');
      router().navigate('#/');
    });
  }

  /* ----- 5.5 หน้าตรวจสอบคำสั่งซื้อ ----- */
  function renderCheckout(mainEl) {
    if (!state.isLoggedIn()) {
      renderGuestGate(mainEl, 'ตรวจสอบคำสั่งซื้อ', '/checkout');
      return;
    }
    if (state.isAdmin()) {
      mainEl.innerHTML =
        '<div class="card auth-container stack">' +
        '  <h2 class="page-section-title" style="margin:0;">บัญชีผู้ดูแลระบบไม่สามารถสั่งซื้อสินค้าได้</h2>' +
        '  <div class="alert alert--info">กรุณาออกจากระบบและเข้าสู่ระบบด้วยบัญชีลูกค้า เพื่อทดลองขั้นตอนสร้างคำสั่งซื้อ</div>' +
        '  <a href="#/admin" class="btn btn--primary btn--full">กลับแดชบอร์ดผู้ดูแล</a>' +
        '  <button type="button" class="btn btn--secondary btn--full" id="btn-switch-from-checkout">ออกจากระบบเพื่อสลับบัญชี</button>' +
        '</div>';
      document.getElementById('btn-switch-from-checkout').addEventListener('click', function () {
        state.logoutDemo();
        router().navigate('#/login?redirect=/checkout');
      });
      return;
    }
    var items = state.getCartDetailedItems();
    if (items.length === 0) {
      mainEl.innerHTML =
        '<div class="empty-state">' +
        '  <h2>ไม่มีสินค้าในตะกร้าสำหรับตรวจสอบคำสั่งซื้อ</h2>' +
        '  <a href="#/" class="btn btn--primary mt-3">กลับไปเลือกสินค้า</a>' +
        '</div>';
      return;
    }

    var user = state.data.currentUser;
    var subtotal = state.getCartSubtotal();
    var shippingFee = mockData.STORE_CONFIG.fixedShippingFee;
    var total = subtotal + shippingFee;

    var itemsHtml = items.map(function (i) {
      return (
        '<div class="summary-row">' +
        '  <span>' + state.escapeHtml(i.name) + ' × ' + i.qty + '</span>' +
        '  <span>' + state.formatCurrency(i.lineTotal) + '</span>' +
        '</div>'
      );
    }).join('');

    var itemsSummaryText = items.map(function (i) {
      return i.name + ' x ' + i.qty;
    }).join(', ');

    mainEl.innerHTML =
      '<form id="checkout-form" class="two-col-layout" action="form-handler.php" method="POST" novalidate>' +
      '  <input type="hidden" name="form_type" value="checkout">' +
      '  <input type="hidden" name="return_hash" value="#/checkout">' +
      '  <input type="hidden" name="items_summary" value="' + state.escapeHtml(itemsSummaryText) + '">' +
      '  <input type="hidden" name="total" value="' + state.escapeHtml(total) + '">' +
      '  <div class="bento-tile bento-animate">' +
      '    <h2 class="page-section-title">ที่อยู่จัดส่ง</h2>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="chk-recipient">ชื่อผู้รับ <span class="form-label__req">*</span></label>' +
      '      <input class="form-control" id="chk-recipient" name="recipientName" type="text" value="' + state.escapeHtml(user.fullName) + '">' +
      '      <span class="form-error" data-error-for="recipientName"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="chk-phone">เบอร์โทรศัพท์ <span class="form-label__req">*</span></label>' +
      '      <input class="form-control" id="chk-phone" name="phone" type="tel" value="' + state.escapeHtml(user.phone) + '">' +
      '      <span class="form-error" data-error-for="phone"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="chk-address">ที่อยู่จัดส่ง <span class="form-label__req">*</span></label>' +
      '      <textarea class="form-control" id="chk-address" name="address" placeholder="บ้านเลขที่ ถนน ตำบล/แขวง อำเภอ/เขต จังหวัด รหัสไปรษณีย์">' + state.escapeHtml(user.defaultAddress || '') + '</textarea>' +
      '      <span class="form-error" data-error-for="address"></span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="bento-tile bento-tile--mint bento-animate bento-delay-1 stack">' +
      '    <h2 class="page-section-title" style="margin:0;">รายการสินค้าและสรุปยอด</h2>' +
      '    <div>' + itemsHtml + '</div>' +
      '    <div style="border-top:1px solid var(--color-border);padding-top:var(--space-2);">' +
      '      <div class="summary-row"><span>ยอดรวมสินค้า</span><span>' + state.formatCurrency(subtotal) + '</span></div>' +
      '      <div class="summary-row"><span>' + state.escapeHtml(mockData.STORE_CONFIG.shippingLabel) + '</span><span>' + state.formatCurrency(shippingFee) + '</span></div>' +
      '      <div class="summary-row summary-row--total"><span>ยอดชำระรวม</span><span style="color:var(--color-primary);">' + state.formatCurrency(total) + '</span></div>' +
      '    </div>' +
      '    <div class="alert alert--demo">' +
      '      <span>เมื่อกดปุ่ม ระบบจะตรวจสอบสต็อกและสร้างตัวอย่างคำสั่งซื้อในเบราว์เซอร์ (ยังไม่บันทึกลงฐานข้อมูลจริง)</span>' +
      '    </div>' +
      '    <div id="checkout-alert" class="alert alert--danger" hidden></div>' +
      '    <button type="submit" class="btn btn--primary btn--full" id="btn-confirm-order">ยืนยันคำสั่งซื้อ (โหมดจำลอง)</button>' +
      '  </div>' +
      '</form>';

    var form = document.getElementById('checkout-form');
    validation.bindLiveErrorClear(form);

    form.addEventListener('submit', function (e) {
      var alertEl = document.getElementById('checkout-alert');
      alertEl.hidden = true;
      var values = {
        recipientName: form.recipientName.value,
        phone: form.phone.value,
        address: form.address.value
      };
      var check = validation.validateCheckout(values);
      validation.applyFieldErrors(form, check.errors);
      if (!check.valid) {
        e.preventDefault();
        return;
      }

      var stockCheck = state.validateCartStock();
      if (!stockCheck.ok) {
        e.preventDefault();
        alertEl.textContent = stockCheck.message;
        alertEl.hidden = false;
        return;
      }

      var submitBtn = document.getElementById('btn-confirm-order');
      submitBtn.disabled = true;
    });
  }

  /* ----- 5.6 หน้ายืนยันคำสั่งซื้อ (แสดงผลตัวอย่างโหมดจำลอง ไม่แอบอ้างว่าบันทึกลง DB จริง) ----- */
  function renderOrderConfirm(mainEl, orderId) {
    var order = state.getOrderById(orderId);
    if (!order) {
      mainEl.innerHTML =
        '<div class="empty-state">' +
        '  <h2>ไม่พบข้อมูลตัวอย่างคำสั่งซื้อ</h2>' +
        '  <a href="#/" class="btn btn--primary mt-3">กลับหน้าร้านค้า</a>' +
        '</div>';
      return;
    }

    mainEl.innerHTML =
      '<div class="auth-container card stack" style="text-align:center;">' +
      '  <div class="alert alert--demo" style="text-align:left;">' +
      '    <strong>แจ้งเตือนโหมดจำลอง Frontend:</strong> หน้าจอนี้แสดงตัวอย่างผลลัพธ์คำสั่งซื้อในหน่วยความจำชั่วคราวเท่านั้น ยังไม่มีการบันทึกลงฐานข้อมูลจริงเนื่องจากยังไม่มี Backend' +
      '  </div>' +
      '  <div style="font-size:2.5rem;color:var(--color-demo);" aria-hidden="true">✓</div>' +
      '  <h2 class="page-section-title" style="margin:0;">สร้างตัวอย่างคำสั่งซื้อเรียบร้อย (โหมดจำลอง)</h2>' +
      '  <div class="card card--compact" style="background:var(--color-surface-muted);text-align:left;">' +
      '    <div class="summary-row"><span>เลขที่คำสั่งซื้อ (ตัวอย่าง)</span><strong>#' + state.escapeHtml(order.id) + '</strong></div>' +
      '    <div class="summary-row"><span>วันที่และเวลา</span><span>' + state.escapeHtml(order.createdAt) + '</span></div>' +
      '    <div class="summary-row"><span>ยอดรวมที่ต้องชำระ</span><strong style="color:var(--color-primary);">' + state.formatCurrency(order.total) + '</strong></div>' +
      '  </div>' +
      '  <a href="#/payment/' + encodeURIComponent(order.id) + '" class="btn btn--primary btn--full">แจ้งชำระเงิน</a>' +
      '  <a href="#/orders" class="btn btn--secondary btn--full">ดูคำสั่งซื้อของฉัน</a>' +
      '</div>';
  }

  /* ----- 5.7 หน้าแจ้งชำระเงิน ----- */
  function renderPaymentForm(mainEl, orderId) {
    if (!state.isLoggedIn()) {
      renderGuestGate(mainEl, 'แจ้งชำระเงิน', '/payment/' + orderId);
      return;
    }
    var order = state.getOrderById(orderId);
    if (!order || order.userId !== state.data.currentUser.id) {
      mainEl.innerHTML =
        '<div class="empty-state">' +
        '  <h2>ไม่พบคำสั่งซื้อหรือไม่มีสิทธิ์เข้าถึง</h2>' +
        '  <a href="#/orders" class="btn btn--primary mt-3">กลับไปคำสั่งซื้อของฉัน</a>' +
        '</div>';
      return;
    }

    var bank = mockData.STORE_CONFIG.paymentChannelSample;
    var selectedFile = null;
    var previewDataUrl = '';

    mainEl.innerHTML =
      '<div class="two-col-layout">' +
      '  <div class="stack">' +
      '    <div class="card stack">' +
      '      <h2 class="page-section-title" style="margin:0;">รายละเอียดคำสั่งซื้อ</h2>' +
      '      <div class="summary-row"><span>เลขที่คำสั่งซื้อ</span><strong>#' + state.escapeHtml(order.id) + '</strong></div>' +
      '      <div class="summary-row"><span>ยอดที่ต้องชำระ</span><strong style="color:var(--color-primary);">' + state.formatCurrency(order.total) + '</strong></div>' +
      '      <div class="summary-row"><span>สถานะปัจจุบัน</span>' + router().getStatusBadgeHtml(order.status) + '</div>' +
      '    </div>' +
      '    <div class="card card--highlight stack">' +
      '      <h3 class="page-section-title" style="margin:0;">ช่องทางการโอนเงิน (ข้อมูลตัวอย่าง)</h3>' +
      '      <div class="text-sm"><strong>ธนาคาร:</strong> ' + state.escapeHtml(bank.bankName) + '</div>' +
      '      <div class="text-sm"><strong>เลขที่บัญชี:</strong> ' + state.escapeHtml(bank.accountNo) + '</div>' +
      '      <div class="text-sm"><strong>ชื่อบัญชี:</strong> ' + state.escapeHtml(bank.accountName) + '</div>' +
      '      <div class="text-xs text-muted">รองรับไฟล์หลักฐาน: JPG, PNG หรือ PDF ขนาดไม่เกิน 5 MB</div>' +
      '    </div>' +
      '  </div>' +
      '  <form id="payment-form" class="card" action="form-handler.php" method="POST" enctype="multipart/form-data" novalidate>' +
      '    <input type="hidden" name="form_type" value="payment">' +
      '    <input type="hidden" name="order_id" value="' + state.escapeHtml(order.id) + '">' +
      '    <input type="hidden" name="expected_total" value="' + state.escapeHtml(order.total) + '">' +
      '    <input type="hidden" name="return_hash" value="#/payment/' + encodeURIComponent(order.id) + '">' +
      '    <h2 class="page-section-title">กรอกข้อมูลการชำระเงิน</h2>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="pay-date">วันที่ชำระเงิน <span class="form-label__req">*</span></label>' +
      '      <input class="form-control" id="pay-date" name="paidDate" type="date" value="' + new Date().toISOString().slice(0, 10) + '">' +
      '      <span class="form-error" data-error-for="paidDate"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="pay-time">เวลาชำระเงิน <span class="form-label__req">*</span></label>' +
      '      <input class="form-control" id="pay-time" name="paidTime" type="time">' +
      '      <span class="form-error" data-error-for="paidTime"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="pay-amount">จำนวนเงินที่ชำระ (บาท) <span class="form-label__req">*</span></label>' +
      '      <input class="form-control" id="pay-amount" name="paidAmount" type="number" step="0.01" value="' + order.total + '">' +
      '      <span class="form-error" data-error-for="paidAmount"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="pay-file">หลักฐานการชำระเงิน (JPG, PNG, PDF ไม่เกิน 5 MB) <span class="form-label__req">*</span></label>' +
      '      <input class="form-control" id="pay-file" name="slipFile" type="file" accept=".jpg,.jpeg,.png,.pdf">' +
      '      <span class="form-error" data-error-for="slipFile"></span>' +
      '      <div id="slip-preview-box" class="upload-preview" hidden></div>' +
      '    </div>' +
      '    <div class="alert alert--demo mb-3">การส่งข้อมูลนี้เป็นการจำลองเปลี่ยนสถานะในเบราว์เซอร์เท่านั้น (ยังไม่ส่งไฟล์เข้า Server จริง)</div>' +
      '    <button type="submit" class="btn btn--primary btn--full" id="btn-submit-payment">ส่งข้อมูลแจ้งชำระเงิน (โหมดจำลอง)</button>' +
      '  </form>' +
      '</div>';

    var form = document.getElementById('payment-form');
    validation.bindLiveErrorClear(form);

    var fileInput = document.getElementById('pay-file');
    var previewBox = document.getElementById('slip-preview-box');

    fileInput.addEventListener('change', function (e) {
      selectedFile = e.target.files[0] || null;
      previewDataUrl = '';
      var errEl = form.querySelector('[data-error-for="slipFile"]');
      if (errEl) errEl.textContent = '';
      fileInput.classList.remove('is-invalid');

      if (!selectedFile) {
        previewBox.hidden = true;
        previewBox.innerHTML = '';
        return;
      }

      previewBox.hidden = false;
      if (selectedFile.type === 'application/pdf') {
        previewBox.innerHTML = '<div class="text-sm fw-600">📄 ไฟล์ PDF ที่เลือก: ' + state.escapeHtml(selectedFile.name) + '</div>';
      } else if (selectedFile.type.indexOf('image/') === 0) {
        var reader = new FileReader();
        reader.onload = function (ev) {
          previewDataUrl = ev.target.result;
          previewBox.innerHTML =
            '<div class="text-xs text-muted mb-2">ตัวอย่างไฟล์: ' + state.escapeHtml(selectedFile.name) + '</div>' +
            '<img src="' + previewDataUrl + '" alt="ตัวอย่างหลักฐานการโอน">';
        };
        reader.readAsDataURL(selectedFile);
      } else {
        previewBox.innerHTML = '<div class="text-sm text-danger">ชนิดไฟล์ไม่รองรับ: ' + state.escapeHtml(selectedFile.name) + '</div>';
      }
    });

    form.addEventListener('submit', function (e) {
      var values = {
        paidDate: form.paidDate.value,
        paidTime: form.paidTime.value,
        paidAmount: form.paidAmount.value
      };
      var check = validation.validatePayment(values, selectedFile, order.total);
      validation.applyFieldErrors(form, check.errors);
      if (!check.valid) {
        e.preventDefault();
        return;
      }

      var submitBtn = document.getElementById('btn-submit-payment');
      submitBtn.disabled = true;
    });
  }

  /* ----- 5.8 หน้าคำสั่งซื้อของฉัน ----- */
  function renderCustomerOrders(mainEl) {
    if (!state.isLoggedIn()) {
      renderGuestGate(mainEl, 'คำสั่งซื้อของฉัน', '/orders');
      return;
    }

    var filterVal = state.data.customerOrderFilter;
    var filters = ['ทั้งหมด', 'รอชำระเงิน', 'รอตรวจสอบ', 'กำลังเตรียมสินค้า', 'จัดส่งแล้ว', 'สำเร็จ'];

    var myOrders = state.data.orders.filter(function (o) {
      return o.userId === state.data.currentUser.id;
    });

    var filtered = myOrders.filter(function (o) {
      return filterVal === 'ทั้งหมด' || o.status === filterVal;
    });

    var filterHtml = filters.map(function (f) {
      return '<button type="button" class="chip ' + (filterVal === f ? 'is-active' : '') + '" data-order-filter="' + state.escapeHtml(f) + '">' + state.escapeHtml(f) + '</button>';
    }).join('');

    var listHtml = filtered.length
      ? filtered.map(function (o) {
          return (
            '<article class="card stack">' +
            '  <div class="row-between">' +
            '    <strong>#' + state.escapeHtml(o.id) + '</strong>' +
            router().getStatusBadgeHtml(o.status) +
            '  </div>' +
            '  <div class="text-sm text-secondary">วันที่สั่งซื้อ: ' + state.escapeHtml(o.createdAt) + '</div>' +
            '  <div class="row-between">' +
            '    <span class="text-sm">ยอดรวม: <strong style="color:var(--color-primary);">' + state.formatCurrency(o.total) + '</strong></span>' +
            '    <div style="display:flex;gap:8px;">' +
            (o.status === 'รอชำระเงิน'
              ? '<a href="#/payment/' + encodeURIComponent(o.id) + '" class="btn btn--sm btn--primary">แจ้งชำระเงิน</a>'
              : '') +
            '      <a href="#/orders/' + encodeURIComponent(o.id) + '" class="btn btn--sm btn--secondary">ดูรายละเอียด</a>' +
            '    </div>' +
            '  </div>' +
            '</article>'
          );
        }).join('')
      : '<div class="empty-state"><p class="fw-600">ไม่พบคำสั่งซื้อในหมวดนี้</p></div>';

    mainEl.innerHTML =
      '<div class="stack">' +
      '  <div class="chip-row" role="group" aria-label="กรองตามสถานะ">' + filterHtml + '</div>' +
      listHtml +
      '</div>';

    mainEl.querySelectorAll('[data-order-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.data.customerOrderFilter = btn.getAttribute('data-order-filter');
        renderCustomerOrders(mainEl);
      });
    });
  }

  /* ----- 5.8 หน้ารายละเอียด/ติดตามสถานะคำสั่งซื้อ (ลูกค้า) ----- */
  function renderCustomerOrderDetail(mainEl, orderId) {
    if (!state.isLoggedIn()) {
      renderGuestGate(mainEl, 'รายละเอียดคำสั่งซื้อ', '/orders/' + orderId);
      return;
    }

    var order = state.getOrderById(orderId);
    if (!order || order.userId !== state.data.currentUser.id) {
      mainEl.innerHTML =
        '<div class="empty-state">' +
        '  <h2>ไม่พบคำสั่งซื้อ</h2>' +
        '  <a href="#/orders" class="btn btn--primary mt-3">กลับรายการคำสั่งซื้อ</a>' +
        '</div>';
      return;
    }

    var statuses = mockData.ORDER_STATUSES;
    var currentIdx = statuses.indexOf(order.status);

    var timelineHtml =
      '<li class="timeline__item is-done">' +
      '  <span class="timeline__marker">✓</span>' +
      '  <div><div class="fw-600 text-sm">สร้างคำสั่งซื้อ</div><div class="text-xs text-muted">' + state.escapeHtml(order.createdAt) + '</div></div>' +
      '</li>' +
      statuses.map(function (st, idx) {
        var cls = '';
        var marker = '○';
        if (idx < currentIdx || (st === 'สำเร็จ' && currentIdx === statuses.length - 1)) {
          cls = 'is-done';
          marker = '✓';
        } else if (idx === currentIdx) {
          cls = 'is-current';
          marker = '●';
        }
        return (
          '<li class="timeline__item ' + cls + '">' +
          '  <span class="timeline__marker">' + marker + '</span>' +
          '  <div><div class="fw-600 text-sm">' + state.escapeHtml(st) + '</div></div>' +
          '</li>'
        );
      }).join('');

    var itemsHtml = order.items.map(function (it) {
      return (
        '<div class="summary-row">' +
        '  <span>' + state.escapeHtml(it.name) + ' × ' + it.qty + '</span>' +
        '  <span>' + state.formatCurrency(it.price * it.qty) + '</span>' +
        '</div>'
      );
    }).join('');

    var paymentSectionHtml = order.paymentInfo
      ? '<div class="alert alert--info">' +
        '  <strong>ข้อมูลการแจ้งชำระเงินล่าสุด:</strong>' +
        '  <span>วันที่ ' + state.escapeHtml(order.paymentInfo.paidDate) + ' เวลา ' + state.escapeHtml(order.paymentInfo.paidTime) + ' | ยอด ' + state.formatCurrency(order.paymentInfo.paidAmount) + '</span>' +
        '  <span>ไฟล์แนบ: ' + state.escapeHtml(order.paymentInfo.fileName) + '</span>' +
        (order.paymentInfo.note ? '<span>หมายเหตุ: ' + state.escapeHtml(order.paymentInfo.note) + '</span>' : '') +
        '</div>'
      : '<div class="alert alert--warning">ยังไม่มีข้อมูลการแจ้งชำระเงิน</div>';

    mainEl.innerHTML =
      '<div class="two-col-layout">' +
      '  <div class="bento-tile bento-animate stack">' +
      '    <div class="row-between">' +
      '      <h2 class="page-section-title" style="margin:0;">#' + state.escapeHtml(order.id) + '</h2>' +
      router().getStatusBadgeHtml(order.status) +
      '    </div>' +
      '    <div class="text-sm"><strong>ผู้รับ:</strong> ' + state.escapeHtml(order.customerName) + ' (' + state.escapeHtml(order.phone) + ')</div>' +
      '    <div class="text-sm"><strong>ที่อยู่จัดส่ง:</strong> ' + state.escapeHtml(order.address) + '</div>' +
      '    <hr style="border:0;border-top:1px solid var(--color-border);margin:4px 0;">' +
      '    <div>' + itemsHtml + '</div>' +
      '    <div class="summary-row"><span>ยอดรวมสินค้า</span><span>' + state.formatCurrency(order.subtotal) + '</span></div>' +
      '    <div class="summary-row"><span>ค่าจัดส่ง</span><span>' + state.formatCurrency(order.shippingFee) + '</span></div>' +
      '    <div class="summary-row summary-row--total"><span>ยอดรวมสุทธิ</span><span style="color:var(--color-primary);">' + state.formatCurrency(order.total) + '</span></div>' +
      paymentSectionHtml +
      (order.status === 'รอชำระเงิน'
        ? '<a href="#/payment/' + encodeURIComponent(order.id) + '" class="btn btn--primary btn--full">แจ้งชำระเงินสำหรับคำสั่งซื้อนี้</a>'
        : '') +
      '  </div>' +
      '  <div class="bento-tile bento-tile--mint bento-animate bento-delay-1 stack">' +
      '    <h3 class="page-section-title" style="margin:0;">ติดตามสถานะคำสั่งซื้อ</h3>' +
      '    <ul class="timeline">' + timelineHtml + '</ul>' +
      '    <div class="text-xs text-muted">หมายเหตุ: การเปลี่ยนสถานะเป็น "สำเร็จ" ดำเนินการโดยผู้ดูแลระบบ</div>' +
      '  </div>' +
      '</div>';
  }

  global.ShopApp = global.ShopApp || {};
  global.ShopApp.customerViews = {
    renderStorefront: renderStorefront,
    renderProductDetail: renderProductDetail,
    renderCart: renderCart,
    renderLogin: renderLogin,
    renderRegister: renderRegister,
    renderAccount: renderAccount,
    renderCheckout: renderCheckout,
    renderOrderConfirm: renderOrderConfirm,
    renderPaymentForm: renderPaymentForm,
    renderCustomerOrders: renderCustomerOrders,
    renderCustomerOrderDetail: renderCustomerOrderDetail
  };
})(window);
