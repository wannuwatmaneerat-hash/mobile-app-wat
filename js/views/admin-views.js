/* =========================================================
   Admin Views: หน้าจอฝั่งผู้ดูแลระบบตาม Wireframe 5.9 – 5.13
   มีการตรวจสอบสิทธิ์ผู้ดูแลระบบ (Role Guard) ทุกหน้าจอ
   ========================================================= */
(function (global) {
  'use strict';

  var state = global.ShopApp.state;
  var mockData = global.ShopApp.mockData;
  var validation = global.ShopApp.validation;

  function router() {
    return global.ShopApp.router;
  }

  function ensureAdminAccess(mainEl) {
    if (state.isAdmin()) return true;
    mainEl.innerHTML =
      '<div class="card auth-container stack">' +
      '  <h2 class="page-section-title" style="margin:0;color:var(--color-danger);">จำกัดสิทธิ์การเข้าถึง (ผู้ดูแลระบบเท่านั้น)</h2>' +
      '  <div class="alert alert--danger">' +
      '    <strong>ไม่อนุญาตให้ลูกค้าทั่วไปเข้าถึงหน้าจัดการของผู้ดูแลระบบ</strong>' +
      '    <span>ตามข้อกำหนดด้านความปลอดภัยใน Requirements.md และ Design.md ต้องเข้าสู่ระบบด้วยบัญชีผู้ดูแลก่อน</span>' +
      '  </div>' +
      '  <a href="#/login" class="btn btn--primary btn--full">ไปหน้าเข้าสู่ระบบ</a>' +
      '  <a href="#/" class="btn btn--secondary btn--full">กลับหน้าร้านค้า</a>' +
      '</div>';
    return false;
  }

  /* ----- 5.9 หน้าแดชบอร์ดผู้ดูแล ----- */
  function renderDashboard(mainEl) {
    if (!ensureAdminAccess(mainEl)) return;

    var orders = state.data.orders;
    var products = state.data.products;
    var pendingCheckCount = orders.filter(function (o) { return o.status === 'รอตรวจสอบ'; }).length;
    var lowStockCount = products.filter(function (p) { return p.stock <= 3; }).length;

    var recentHtml = orders.slice(0, 5).map(function (o) {
      return (
        '<div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--color-border);">' +
        '  <div>' +
        '    <div class="fw-600 text-sm">#' + state.escapeHtml(o.id) + '</div>' +
        '    <div class="text-xs text-muted">' + state.escapeHtml(o.customerName) + ' • ' + state.formatCurrency(o.total) + '</div>' +
        '  </div>' +
        '  <div style="display:flex;align-items:center;gap:8px;">' +
        router().getStatusBadgeHtml(o.status) +
        '    <a href="#/admin/orders/' + encodeURIComponent(o.id) + '" class="btn btn--sm btn--secondary">ดู</a>' +
        '  </div>' +
        '</div>'
      );
    }).join('');

    mainEl.innerHTML =
      '<div class="stack">' +
      '  <div class="alert alert--demo bento-animate">' +
      '    <strong>แดชบอร์ดผู้ดูแล (โหมดจำลอง Frontend):</strong> ตัวเลขสรุปคำนวณจากข้อมูลตัวอย่างในหน่วยความจำเท่านั้น' +
      '  </div>' +
      '  <div class="kpi-grid">' +
      '    <div class="kpi-card bento-animate"><div class="kpi-card__value">' + orders.length + '</div><div class="kpi-card__label">คำสั่งซื้อทั้งหมด</div></div>' +
      '    <div class="kpi-card kpi-card--accent bento-animate bento-delay-1"><div class="kpi-card__value">' + pendingCheckCount + '</div><div class="kpi-card__label">รอตรวจสอบชำระเงิน</div></div>' +
      '    <div class="kpi-card bento-animate bento-delay-2"><div class="kpi-card__value">' + products.length + '</div><div class="kpi-card__label">รายการสินค้า</div></div>' +
      '    <div class="kpi-card bento-animate bento-delay-3"><div class="kpi-card__value" style="color:var(--color-warning);">' + lowStockCount + '</div><div class="kpi-card__label">สินค้าใกล้หมด (≤3)</div></div>' +
      '  </div>' +
      '  <div class="bento-grid">' +
      '    <div class="bento-tile bento-tile--mint bento-col-5 bento-animate bento-delay-1 stack">' +
      '      <span class="bento-stat-pill" style="align-self:flex-start;">⚙️ ศูนย์ควบคุม</span>' +
      '      <h2 class="page-section-title" style="margin:0;">เมนูจัดการ</h2>' +
      '      <a href="#/admin/products" class="btn btn--primary btn--full">จัดการสินค้า</a>' +
      '      <a href="#/admin/orders" class="btn btn--secondary btn--full">จัดการคำสั่งซื้อ</a>' +
      '      <button type="button" class="btn btn--secondary btn--full" id="btn-go-pending-payments">ตรวจสอบการชำระเงิน (' + pendingCheckCount + ')</button>' +
      '    </div>' +
      '    <div class="bento-tile bento-col-7 bento-animate bento-delay-2">' +
      '      <h2 class="page-section-title">รายการคำสั่งซื้อล่าสุด</h2>' +
      (recentHtml || '<div class="text-sm text-muted">ยังไม่มีคำสั่งซื้อ</div>') +
      '    </div>' +
      '  </div>' +
      '</div>';

    document.getElementById('btn-go-pending-payments').addEventListener('click', function () {
      state.data.adminOrderFilter = 'รอตรวจสอบ';
      router().navigate('#/admin/orders');
    });
  }

  /* ----- 5.10 หน้าจัดการสินค้า (ผู้ดูแล) ----- */
  function renderProductList(mainEl) {
    if (!ensureAdminAccess(mainEl)) return;

    var q = state.data.adminProductSearch.trim().toLowerCase();
    var list = state.data.products.filter(function (p) {
      return !q || p.name.toLowerCase().indexOf(q) !== -1 || p.category.toLowerCase().indexOf(q) !== -1;
    });

    var rowsHtml = list.length
      ? list.map(function (p) {
          return (
            '<div class="card card--compact line-item">' +
            '  <div class="line-item__thumb"><img src="' + state.escapeHtml(p.image) + '" alt="' + state.escapeHtml(p.name) + '"></div>' +
            '  <div class="line-item__info">' +
            '    <div class="fw-600">' + state.escapeHtml(p.name) + '</div>' +
            '    <div class="text-sm text-secondary">ราคา ' + state.formatCurrency(p.price) + ' • คงเหลือ ' + p.stock + ' ชิ้น</div>' +
            '    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">' +
            '      <a href="#/admin/products/' + encodeURIComponent(p.id) + '/edit" class="btn btn--sm btn--secondary">แก้ไข</a>' +
            '      <button type="button" class="btn btn--sm btn--danger" data-delete-product="' + state.escapeHtml(p.id) + '">ลบ</button>' +
            '      <button type="button" class="btn btn--sm btn--ghost" data-preview-product="' + state.escapeHtml(p.id) + '">ดู</button>' +
            '    </div>' +
            '  </div>' +
            '</div>'
          );
        }).join('')
      : '<div class="empty-state"><p class="fw-600">ไม่พบสินค้าที่ค้นหา</p></div>';

    mainEl.innerHTML =
      '<div class="stack">' +
      '  <div class="search-bar" style="margin:0;">' +
      '    <label for="admin-prod-search" class="sr-only">ค้นหาสินค้า</label>' +
      '    <input id="admin-prod-search" type="search" class="form-control" placeholder="ค้นหาสินค้า..." value="' + state.escapeHtml(state.data.adminProductSearch) + '">' +
      '  </div>' +
      '  <a href="#/admin/products/new" class="btn btn--primary btn--full">+ เพิ่มสินค้า</a>' +
      rowsHtml +
      '</div>';

    var searchInput = document.getElementById('admin-prod-search');
    searchInput.addEventListener('input', function (e) {
      state.data.adminProductSearch = e.target.value;
      renderProductList(mainEl);
      var nextInput = document.getElementById('admin-prod-search');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
      }
    });

    mainEl.querySelectorAll('[data-delete-product]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-delete-product');
        var prod = state.getProductById(pid);
        if (!prod) return;
        router().openModal({
          title: 'ยืนยันการลบสินค้า (โหมดจำลอง)',
          bodyHtml: '<p>ต้องการลบ <strong>' + state.escapeHtml(prod.name) + '</strong> ออกจากรายการตัวอย่างหรือไม่?</p><p class="text-xs text-muted">การลบนี้มีผลเฉพาะในหน่วยความจำชั่วคราว (ยังไม่มี Database)</p>',
          actions: [
            { label: 'ยกเลิก', className: 'btn--secondary' },
            {
              label: 'ยืนยันลบ (โหมดจำลอง)',
              className: 'btn--danger-solid',
              onClick: function () {
                state.deleteProductPreview(pid);
                router().showToast('ลบสินค้าตัวอย่างในหน่วยความจำแล้ว', 'demo');
                renderProductList(mainEl);
              }
            }
          ]
        });
      });
    });

    mainEl.querySelectorAll('[data-preview-product]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prod = state.getProductById(btn.getAttribute('data-preview-product'));
        if (!prod) return;
        router().openModal({
          title: prod.name,
          bodyHtml:
            '<img src="' + state.escapeHtml(prod.image) + '" alt="" style="max-height:180px;margin:0 auto 12px;border-radius:8px;">' +
            '<p><strong>หมวดหมู่:</strong> ' + state.escapeHtml(prod.category) + '</p>' +
            '<p><strong>ราคา:</strong> ' + state.formatCurrency(prod.price) + ' | <strong>คงเหลือ:</strong> ' + prod.stock + ' ชิ้น</p>' +
            '<p>' + state.escapeHtml(prod.description) + '</p>',
          actions: [{ label: 'ปิด', className: 'btn--primary' }]
        });
      });
    });
  }

  /* ----- 5.11 หน้าเพิ่ม/แก้ไขสินค้า (ผู้ดูแล) ----- */
  function renderProductForm(mainEl, productId) {
    if (!ensureAdminAccess(mainEl)) return;

    var existing = productId ? state.getProductById(productId) : null;
    if (productId && !existing) {
      mainEl.innerHTML = '<div class="empty-state"><h2>ไม่พบสินค้าที่ต้องการแก้ไข</h2><a href="#/admin/products" class="btn btn--primary mt-3">กลับหน้ารายการสินค้า</a></div>';
      return;
    }

    var selectedImgFile = null;
    var uploadedImageDataUrl = existing ? existing.image : '';

    var returnHash = existing
      ? '#/admin/products/' + encodeURIComponent(existing.id) + '/edit'
      : '#/admin/products/new';

    mainEl.innerHTML =
      '<div class="auth-container">' +
      '  <form id="admin-product-form" class="card" action="form-handler.php" method="POST" enctype="multipart/form-data" novalidate>' +
      '    <input type="hidden" name="form_type" value="admin_product">' +
      '    <input type="hidden" name="mode" value="' + (existing ? 'edit' : 'create') + '">' +
      '    <input type="hidden" name="product_id" value="' + state.escapeHtml(existing ? existing.id : '') + '">' +
      '    <input type="hidden" name="return_hash" value="' + state.escapeHtml(returnHash) + '">' +
      '    <h2 class="page-section-title">' + (existing ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่') + '</h2>' +
      '    <div class="alert alert--demo mb-3">การบันทึกนี้เป็นการอัปเดตข้อมูลจำลองใน Frontend เท่านั้น (ยังไม่มี Database)</div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="prod-name">ชื่อสินค้า <span class="form-label__req">*</span></label>' +
      '      <input class="form-control" id="prod-name" name="name" type="text" value="' + state.escapeHtml(existing ? existing.name : '') + '">' +
      '      <span class="form-error" data-error-for="name"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="prod-cat">หมวดหมู่ <span class="form-label__req">*</span></label>' +
      '      <select class="form-control" id="prod-cat" name="category">' +
      '        <option value="อุปกรณ์ไอที" ' + (existing && existing.category === 'อุปกรณ์ไอที' ? 'selected' : '') + '>อุปกรณ์ไอที</option>' +
      '        <option value="เครื่องเขียน" ' + (existing && existing.category === 'เครื่องเขียน' ? 'selected' : '') + '>เครื่องเขียน</option>' +
      '      </select>' +
      '      <span class="form-error" data-error-for="category"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="prod-desc">รายละเอียดสินค้า <span class="form-label__req">*</span></label>' +
      '      <textarea class="form-control" id="prod-desc" name="description">' + state.escapeHtml(existing ? existing.description : '') + '</textarea>' +
      '      <span class="form-error" data-error-for="description"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="prod-price">ราคา (บาท) <span class="form-label__req">*</span></label>' +
      '      <input class="form-control" id="prod-price" name="price" type="number" step="0.01" value="' + (existing ? existing.price : '') + '">' +
      '      <span class="form-error" data-error-for="price"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="prod-stock">จำนวนคงเหลือ <span class="form-label__req">*</span></label>' +
      '      <input class="form-control" id="prod-stock" name="stock" type="number" step="1" value="' + (existing ? existing.stock : '0') + '">' +
      '      <span class="form-error" data-error-for="stock"></span>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="prod-img">รูปภาพสินค้า (JPG/PNG ไม่เกิน 5 MB)</label>' +
      '      <input class="form-control" id="prod-img" name="productImage" type="file" accept=".jpg,.jpeg,.png">' +
      '      <span class="form-error" data-error-for="productImage"></span>' +
      '      <div id="prod-img-preview" class="upload-preview" ' + (uploadedImageDataUrl ? '' : 'hidden') + '>' +
      (uploadedImageDataUrl ? '<img src="' + state.escapeHtml(uploadedImageDataUrl) + '" alt="ตัวอย่างรูปสินค้า">' : '') +
      '      </div>' +
      '    </div>' +
      '    <button type="submit" class="btn btn--primary btn--full">อัปเดตข้อมูลตัวอย่าง (โหมดจำลอง)</button>' +
      '  </form>' +
      '</div>';

    var form = document.getElementById('admin-product-form');
    validation.bindLiveErrorClear(form);

    document.getElementById('prod-img').addEventListener('change', function (e) {
      selectedImgFile = e.target.files[0] || null;
      var previewEl = document.getElementById('prod-img-preview');
      if (!selectedImgFile) return;
      if (selectedImgFile.type === 'image/jpeg' || selectedImgFile.type === 'image/png') {
        var reader = new FileReader();
        reader.onload = function (ev) {
          uploadedImageDataUrl = ev.target.result;
          previewEl.hidden = false;
          previewEl.innerHTML = '<img src="' + uploadedImageDataUrl + '" alt="ตัวอย่างรูปสินค้า">';
        };
        reader.readAsDataURL(selectedImgFile);
      }
    });

    form.addEventListener('submit', function (e) {
      var values = {
        name: form.name.value,
        category: form.category.value,
        description: form.description.value,
        price: form.price.value,
        stock: form.stock.value
      };
      var check = validation.validateProductForm(values, selectedImgFile);
      validation.applyFieldErrors(form, check.errors);
      if (!check.valid) {
        e.preventDefault();
        return;
      }
    });
  }

  /* ----- 5.12 หน้าจัดการคำสั่งซื้อ (ผู้ดูแล) ----- */
  function renderOrderList(mainEl) {
    if (!ensureAdminAccess(mainEl)) return;

    var filterVal = state.data.adminOrderFilter;
    var searchVal = state.data.adminOrderSearch.trim().toLowerCase();
    var filters = ['ทั้งหมด'].concat(mockData.ORDER_STATUSES);

    var filtered = state.data.orders.filter(function (o) {
      var matchStatus = filterVal === 'ทั้งหมด' || o.status === filterVal;
      var matchSearch = !searchVal || o.id.toLowerCase().indexOf(searchVal) !== -1 || o.customerName.toLowerCase().indexOf(searchVal) !== -1;
      return matchStatus && matchSearch;
    });

    var filterHtml = filters.map(function (f) {
      return '<button type="button" class="chip ' + (filterVal === f ? 'is-active' : '') + '" data-admin-order-filter="' + state.escapeHtml(f) + '">' + state.escapeHtml(f) + '</button>';
    }).join('');

    var cardsHtml = filtered.length
      ? filtered.map(function (o) {
          return (
            '<article class="card stack">' +
            '  <div class="row-between">' +
            '    <strong>#' + state.escapeHtml(o.id) + '</strong>' +
            router().getStatusBadgeHtml(o.status) +
            '  </div>' +
            '  <div class="text-sm">ลูกค้า: ' + state.escapeHtml(o.customerName) + '</div>' +
            '  <div class="row-between">' +
            '    <span class="text-sm">ยอดรวม: <strong style="color:var(--color-primary);">' + state.formatCurrency(o.total) + '</strong></span>' +
            '    <a href="#/admin/orders/' + encodeURIComponent(o.id) + '" class="btn btn--sm btn--primary">ดูรายละเอียด</a>' +
            '  </div>' +
            '</article>'
          );
        }).join('')
      : '<div class="empty-state"><p class="fw-600">ไม่พบคำสั่งซื้อตามเงื่อนไขที่เลือก</p></div>';

    mainEl.innerHTML =
      '<div class="stack">' +
      '  <div class="search-bar" style="margin:0;">' +
      '    <label for="admin-order-search" class="sr-only">ค้นหาเลขคำสั่งซื้อ</label>' +
      '    <input id="admin-order-search" type="search" class="form-control" placeholder="ค้นหาเลขคำสั่งซื้อ หรือชื่อลูกค้า..." value="' + state.escapeHtml(state.data.adminOrderSearch) + '">' +
      '  </div>' +
      '  <div class="chip-row" style="margin:0;">' + filterHtml + '</div>' +
      cardsHtml +
      '</div>';

    var searchInput = document.getElementById('admin-order-search');
    searchInput.addEventListener('input', function (e) {
      state.data.adminOrderSearch = e.target.value;
      renderOrderList(mainEl);
      var nextInput = document.getElementById('admin-order-search');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
      }
    });

    mainEl.querySelectorAll('[data-admin-order-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.data.adminOrderFilter = btn.getAttribute('data-admin-order-filter');
        renderOrderList(mainEl);
      });
    });
  }

  /* ----- 5.13 หน้ารายละเอียดคำสั่งซื้อ/ตรวจสอบการชำระเงิน (ผู้ดูแล) ----- */
  function renderOrderDetail(mainEl, orderId) {
    if (!ensureAdminAccess(mainEl)) return;

    var order = state.getOrderById(orderId);
    if (!order) {
      mainEl.innerHTML = '<div class="empty-state"><h2>ไม่พบคำสั่งซื้อ</h2><a href="#/admin/orders" class="btn btn--primary mt-3">กลับหน้ารายการคำสั่งซื้อ</a></div>';
      return;
    }

    var itemsHtml = order.items.map(function (it) {
      return '<div class="summary-row"><span>' + state.escapeHtml(it.name) + ' × ' + it.qty + '</span><span>' + state.formatCurrency(it.price * it.qty) + '</span></div>';
    }).join('');

    var statusOptionsHtml = mockData.ORDER_STATUSES.map(function (st) {
      return '<option value="' + state.escapeHtml(st) + '" ' + (order.status === st ? 'selected' : '') + '>' + state.escapeHtml(st) + '</option>';
    }).join('');

    mainEl.innerHTML =
      '<div class="two-col-layout">' +
      '  <div class="bento-tile bento-animate stack">' +
      '    <div class="row-between">' +
      '      <h2 class="page-section-title" style="margin:0;">#' + state.escapeHtml(order.id) + '</h2>' +
      router().getStatusBadgeHtml(order.status) +
      '    </div>' +
      '    <div class="text-sm"><strong>ลูกค้า:</strong> ' + state.escapeHtml(order.customerName) + '</div>' +
      '    <div class="text-sm"><strong>เบอร์โทรศัพท์:</strong> ' + state.escapeHtml(order.phone) + '</div>' +
      '    <div class="text-sm"><strong>ที่อยู่จัดส่ง:</strong> ' + state.escapeHtml(order.address) + '</div>' +
      '    <hr style="border:0;border-top:1px solid var(--color-border);margin:4px 0;">' +
      '    <div>' + itemsHtml + '</div>' +
      '    <div class="summary-row"><span>ค่าจัดส่ง</span><span>' + state.formatCurrency(order.shippingFee) + '</span></div>' +
      '    <div class="summary-row summary-row--total"><span>ยอดรวม</span><span style="color:var(--color-primary);">' + state.formatCurrency(order.total) + '</span></div>' +
      '  </div>' +
      '  <div class="stack">' +
      '    <div class="bento-tile bento-tile--mint bento-animate bento-delay-1 stack">' +
      '      <h3 class="page-section-title" style="margin:0;">หลักฐานการชำระเงิน</h3>' +
      (order.paymentInfo
        ? '<div class="text-sm">วันที่โอน: ' + state.escapeHtml(order.paymentInfo.paidDate) + ' เวลา ' + state.escapeHtml(order.paymentInfo.paidTime) + '</div>' +
          '<div class="text-sm">ยอดแจ้งโอน: <strong>' + state.formatCurrency(order.paymentInfo.paidAmount) + '</strong></div>' +
          '<div class="text-sm">ไฟล์: ' + state.escapeHtml(order.paymentInfo.fileName) + '</div>' +
          (order.paymentInfo.note ? '<div class="alert alert--info text-xs">' + state.escapeHtml(order.paymentInfo.note) + '</div>' : '') +
          '<button type="button" class="btn btn--secondary btn--full" id="btn-show-slip">แสดงหลักฐาน</button>'
        : '<div class="alert alert--warning">ลูกค้ายังไม่ได้แจ้งชำระเงิน</div>') +
      '      <div style="display:grid;gap:8px;">' +
      '        <button type="button" class="btn btn--success btn--full" id="btn-verify-payment" ' + (!order.paymentInfo ? 'disabled' : '') + '>ยืนยันการชำระเงิน</button>' +
      '        <button type="button" class="btn btn--danger btn--full" id="btn-flag-payment">แจ้งปัญหา/ให้ตรวจสอบเพิ่ม</button>' +
      '      </div>' +
      '    </div>' +
      '    <form id="admin-status-form" class="bento-tile bento-animate bento-delay-2 stack" action="form-handler.php" method="POST" novalidate>' +
      '      <input type="hidden" name="form_type" value="admin_status">' +
      '      <input type="hidden" name="order_id" value="' + state.escapeHtml(order.id) + '">' +
      '      <input type="hidden" name="return_hash" value="#/admin/orders/' + encodeURIComponent(order.id) + '">' +
      '      <h3 class="page-section-title" style="margin:0;">สถานะคำสั่งซื้อ</h3>' +
      '      <div class="form-group" style="margin:0;">' +
      '        <label class="form-label" for="admin-status-select">เลือกสถานะ</label>' +
      '        <select class="form-control" id="admin-status-select" name="status">' + statusOptionsHtml + '</select>' +
      '      </div>' +
      '      <div class="alert alert--demo">การเปลี่ยนสถานะเป็นการจำลองใน Frontend เท่านั้น (ยังไม่มี Backend/Database)</div>' +
      '      <button type="submit" class="btn btn--primary btn--full">อัปเดตสถานะ (โหมดจำลอง)</button>' +
      '    </form>' +
      '  </div>' +
      '</div>';

    var showSlipBtn = document.getElementById('btn-show-slip');
    if (showSlipBtn && order.paymentInfo) {
      showSlipBtn.addEventListener('click', function () {
        var slipBody = order.paymentInfo.previewUrl
          ? '<img src="' + state.escapeHtml(order.paymentInfo.previewUrl) + '" alt="หลักฐานการชำระเงิน" style="margin:0 auto;max-height:360px;border-radius:8px;">'
          : '<p>ชื่อไฟล์แนบ: <strong>' + state.escapeHtml(order.paymentInfo.fileName) + '</strong> (ไฟล์ที่ไม่ใช่รูปภาพ เช่น PDF)</p>';
        router().openModal({
          title: 'หลักฐานการชำระเงิน #' + order.id,
          bodyHtml: slipBody,
          actions: [{ label: 'ปิด', className: 'btn--primary' }]
        });
      });
    }

    var verifyBtn = document.getElementById('btn-verify-payment');
    if (verifyBtn) {
      verifyBtn.addEventListener('click', function () {
        router().openModal({
          title: 'ยืนยันการตรวจสอบการชำระเงิน (โหมดจำลอง)',
          bodyHtml: '<p>ต้องการยืนยันการชำระเงินสำหรับ <strong>#' + state.escapeHtml(order.id) + '</strong> และเปลี่ยนสถานะเป็น <strong>"กำลังเตรียมสินค้า"</strong> หรือไม่?</p>',
          actions: [
            { label: 'ยกเลิก', className: 'btn--secondary' },
            {
              label: 'ยืนยัน (โหมดจำลอง)',
              className: 'btn--success',
              onClick: function () {
                state.updateOrderStatusPreview(order.id, 'กำลังเตรียมสินค้า', 'ผู้ดูแลยืนยันการชำระเงินตัวอย่างแล้ว');
                router().showToast('จำลองการยืนยันชำระเงิน: สถานะเปลี่ยนเป็น "กำลังเตรียมสินค้า"', 'demo');
                renderOrderDetail(mainEl, order.id);
              }
            }
          ]
        });
      });
    }

    document.getElementById('btn-flag-payment').addEventListener('click', function () {
      router().openModal({
        title: 'แจ้งปัญหา / ให้ตรวจสอบเพิ่มเติม',
        bodyHtml:
          '<div class="form-group" style="margin:0;">' +
          '  <label class="form-label" for="issue-reason">ระบุรายละเอียดปัญหาที่พบ</label>' +
          '  <textarea id="issue-reason" class="form-control" placeholder="เช่น ยอดโอนไม่ตรงกับคำสั่งซื้อ หรือภาพหลักฐานไม่ชัดเจน"></textarea>' +
          '  <span id="issue-reason-err" class="form-error"></span>' +
          '</div>',
        actions: [
          { label: 'ยกเลิก', className: 'btn--secondary' },
          {
            label: 'บันทึกแจ้งปัญหา (โหมดจำลอง)',
            className: 'btn--danger-solid',
            onClick: function (closeModal) {
              var reasonEl = document.getElementById('issue-reason');
              var errEl = document.getElementById('issue-reason-err');
              var check = validation.validateIssueNote(reasonEl.value);
              if (!check.valid) {
                errEl.textContent = check.message;
                reasonEl.classList.add('is-invalid');
                return true;
              }
              state.flagOrderPaymentIssuePreview(order.id, reasonEl.value);
              closeModal();
              router().showToast('บันทึกข้อความแจ้งตรวจสอบเพิ่มเติมในโหมดจำลองแล้ว', 'demo');
              renderOrderDetail(mainEl, order.id);
            }
          }
        ]
      });
    });

    document.getElementById('admin-status-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var statusForm = e.currentTarget;
      var nextStatus = document.getElementById('admin-status-select').value;
      router().openModal({
        title: 'ยืนยันการเปลี่ยนสถานะคำสั่งซื้อ (โหมดจำลอง)',
        bodyHtml: '<p>ต้องการเปลี่ยนสถานะคำสั่งซื้อ <strong>#' + state.escapeHtml(order.id) + '</strong> เป็น <strong>"' + state.escapeHtml(nextStatus) + '"</strong> หรือไม่?</p>',
        actions: [
          { label: 'ยกเลิก', className: 'btn--secondary' },
          {
            label: 'ยืนยันเปลี่ยนสถานะ',
            className: 'btn--primary',
            onClick: function () {
              statusForm.submit();
            }
          }
        ]
      });
    });
  }

  global.ShopApp = global.ShopApp || {};
  global.ShopApp.adminViews = {
    renderDashboard: renderDashboard,
    renderProductList: renderProductList,
    renderProductForm: renderProductForm,
    renderOrderList: renderOrderList,
    renderOrderDetail: renderOrderDetail
  };
})(window);
