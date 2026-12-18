/* =========================================================
   State Manager: จัดการข้อมูลจำลองในหน่วยความจำ (In-Memory Simulation)
   หมายเหตุ: ไม่มีการบันทึกข้อมูลลงฐานข้อมูลจริง (ยังไม่มี Backend)
   ========================================================= */
(function (global) {
  'use strict';

  var mockData = global.ShopApp.mockData;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  var DEMO_SESSION_KEY = 'wat_mba_demo_user';

  function saveDemoSessionUser(user) {
    try {
      if (global.sessionStorage) {
        global.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
      }
    } catch (err) {
      // ข้ามถ้าเบราว์เซอร์ปิดการใช้งาน sessionStorage
    }
  }

  function loadDemoSessionUser() {
    try {
      if (!global.sessionStorage) return null;
      var raw = global.sessionStorage.getItem(DEMO_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function clearDemoSessionUser() {
    try {
      if (global.sessionStorage) {
        global.sessionStorage.removeItem(DEMO_SESSION_KEY);
      }
    } catch (err) {
      // ข้ามถ้าเบราว์เซอร์ปิดการใช้งาน sessionStorage
    }
  }

  var state = {
    products: clone(mockData.INITIAL_PRODUCTS),
    users: clone(mockData.INITIAL_USERS),
    orders: clone(mockData.INITIAL_ORDERS),
    cart: [
      { productId: 'P001', qty: 1 }
    ],
    currentUser: loadDemoSessionUser(),
    searchQuery: '',
    categoryFilter: 'ทั้งหมด',
    customerOrderFilter: 'ทั้งหมด',
    adminProductSearch: '',
    adminOrderSearch: '',
    adminOrderFilter: 'ทั้งหมด',
    lastOrderPreviewId: null
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(amount) {
    return Number(amount || 0).toLocaleString('th-TH') + ' บาท';
  }

  function formatNowTimestamp() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return (
      d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())
    );
  }

  function getProductById(productId) {
    return state.products.find(function (p) { return p.id === productId; }) || null;
  }

  function getOrderById(orderId) {
    return state.orders.find(function (o) { return o.id === orderId; }) || null;
  }

  function getCartDetailedItems() {
    return state.cart
      .map(function (entry) {
        var product = getProductById(entry.productId);
        if (!product) return null;
        return {
          productId: product.id,
          name: product.name,
          price: product.price,
          stock: product.stock,
          image: product.image,
          qty: entry.qty,
          lineTotal: product.price * entry.qty
        };
      })
      .filter(Boolean);
  }

  function getCartCount() {
    return state.cart.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  function getCartSubtotal() {
    return getCartDetailedItems().reduce(function (sum, item) {
      return sum + item.lineTotal;
    }, 0);
  }

  function addToCart(productId, qty) {
    var product = getProductById(productId);
    if (!product) {
      return { ok: false, message: 'ไม่พบข้อมูลสินค้าในระบบจำลอง' };
    }
    if (product.stock <= 0) {
      return { ok: false, message: 'สินค้านี้หมดสต็อกชั่วคราว ไม่สามารถเพิ่มลงตะกร้าได้' };
    }

    var existing = state.cart.find(function (c) { return c.productId === productId; });
    var currentQty = existing ? existing.qty : 0;
    var nextQty = currentQty + qty;

    if (nextQty > product.stock) {
      return {
        ok: false,
        message: 'จำนวนรวมเกินสินค้าคงเหลือ (คงเหลือ ' + product.stock + ' ชิ้น)'
      };
    }

    if (existing) {
      existing.qty = nextQty;
    } else {
      state.cart.push({ productId: productId, qty: qty });
    }
    return { ok: true, message: 'เพิ่ม "' + product.name + '" ลงตะกร้าตัวอย่างแล้ว' };
  }

  function updateCartQty(productId, nextQty) {
    var product = getProductById(productId);
    if (!product) return { ok: false, message: 'ไม่พบสินค้า' };
    if (nextQty < 1) {
      removeFromCart(productId);
      return { ok: true, message: 'นำสินค้าออกจากตะกร้าตัวอย่างแล้ว' };
    }
    if (nextQty > product.stock) {
      return { ok: false, message: 'จำนวนเกินสินค้าคงเหลือ (' + product.stock + ' ชิ้น)' };
    }
    var item = state.cart.find(function (c) { return c.productId === productId; });
    if (item) item.qty = nextQty;
    return { ok: true };
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter(function (c) { return c.productId !== productId; });
  }

  function validateCartStock() {
    var items = getCartDetailedItems();
    if (items.length === 0) {
      return { ok: false, message: 'ยังไม่มีสินค้าในตะกร้า' };
    }
    for (var i = 0; i < items.length; i += 1) {
      var item = items[i];
      if (item.stock <= 0) {
        return { ok: false, message: 'สินค้า "' + item.name + '" หมดสต็อก กรุณาลบออกจากตะกร้า' };
      }
      if (item.qty > item.stock) {
        return {
          ok: false,
          message: 'สินค้า "' + item.name + '" คงเหลือ ' + item.stock + ' ชิ้น กรุณาปรับจำนวน'
        };
      }
    }
    return { ok: true };
  }

  /* ----- การจำลองสิทธิ์ผู้ใช้งาน (Auth Simulation) ----- */
  function loginDemo(identifier, password) {
    var cleanId = identifier.trim().toLowerCase();
    var matched = state.users.find(function (u) {
      return (
        (u.email.toLowerCase() === cleanId || u.username.toLowerCase() === cleanId) &&
        u.password === password
      );
    });
    if (!matched) {
      return {
        ok: false,
        message: 'อีเมล/ชื่อผู้ใช้ หรือรหัสผ่านไม่ถูกต้อง (ตรวจสอบบัญชีตัวอย่างในกล่องข้อมูลทดสอบ)'
      };
    }
    state.currentUser = clone(matched);
    saveDemoSessionUser(state.currentUser);
    return { ok: true, user: state.currentUser };
  }

  function registerDemo(payload) {
    var duplicate = state.users.some(function (u) {
      return (
        u.email.toLowerCase() === payload.email.toLowerCase() ||
        u.username.toLowerCase() === payload.username.toLowerCase()
      );
    });
    if (duplicate) {
      return { ok: false, message: 'อีเมลหรือชื่อผู้ใช้นี้มีอยู่ในข้อมูลจำลองแล้ว' };
    }
    var newUser = {
      id: 'U-DEMO-' + String(state.users.length + 1).padStart(2, '0'),
      username: payload.username.trim(),
      email: payload.email.trim(),
      password: payload.password,
      fullName: payload.fullName.trim(),
      phone: payload.phone.trim(),
      defaultAddress: '',
      role: 'customer'
    };
    state.users.push(newUser);
    state.currentUser = clone(newUser);
    saveDemoSessionUser(state.currentUser);
    return { ok: true, user: state.currentUser };
  }

  function logoutDemo() {
    state.currentUser = null;
    clearDemoSessionUser();
  }

  function isLoggedIn() {
    return Boolean(state.currentUser);
  }

  function isAdmin() {
    return Boolean(state.currentUser && state.currentUser.role === 'admin');
  }

  /* ----- การจำลองคำสั่งซื้อและการชำระเงิน (Order & Payment Simulation) ----- */
  function createOrderPreview(shippingPayload) {
    if (!state.currentUser) {
      return { ok: false, message: 'กรุณาเข้าสู่ระบบก่อนสร้างคำสั่งซื้อ' };
    }
    if (state.currentUser.role !== 'customer') {
      return { ok: false, message: 'เฉพาะบัญชีลูกค้าเท่านั้นที่สามารถสร้างคำสั่งซื้อได้' };
    }
    var stockCheck = validateCartStock();
    if (!stockCheck.ok) {
      return stockCheck;
    }

    var detailedItems = getCartDetailedItems();
    var subtotal = getCartSubtotal();
    var shippingFee = mockData.STORE_CONFIG.fixedShippingFee;
    var total = subtotal + shippingFee;
    var orderNumber = 'ORDER-DEMO-' + String(state.orders.length + 1).padStart(4, '0');

    var newOrder = {
      id: orderNumber,
      userId: state.currentUser.id,
      customerName: shippingPayload.recipientName.trim(),
      phone: shippingPayload.phone.trim(),
      address: shippingPayload.address.trim(),
      createdAt: formatNowTimestamp(),
      items: detailedItems.map(function (i) {
        return {
          productId: i.productId,
          name: i.name,
          price: i.price,
          qty: i.qty
        };
      }),
      subtotal: subtotal,
      shippingFee: shippingFee,
      total: total,
      status: 'รอชำระเงิน',
      paymentInfo: null
    };

    // ปรับสต็อกจำลองในหน่วยความจำเพื่อให้เห็นการคำนวณทันที (ไม่เชื่อมต่อ DB)
    detailedItems.forEach(function (item) {
      var prod = getProductById(item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.qty);
      }
    });

    state.orders.unshift(newOrder);
    state.cart = [];
    state.lastOrderPreviewId = newOrder.id;
    return { ok: true, order: newOrder };
  }

  function submitPaymentPreview(orderId, paymentPayload) {
    var order = getOrderById(orderId);
    if (!order) return { ok: false, message: 'ไม่พบคำสั่งซื้อในระบบจำลอง' };
    if (!state.currentUser || order.userId !== state.currentUser.id) {
      return { ok: false, message: 'ไม่มีสิทธิ์แจ้งชำระเงินสำหรับคำสั่งซื้อนี้' };
    }

    order.paymentInfo = {
      paidDate: paymentPayload.paidDate,
      paidTime: paymentPayload.paidTime,
      paidAmount: Number(paymentPayload.paidAmount),
      fileName: paymentPayload.fileName,
      fileType: paymentPayload.fileType,
      previewUrl: paymentPayload.previewUrl,
      note: 'รอผู้ดูแลตรวจสอบ (ข้อมูลจำลองในเบราว์เซอร์)'
    };
    order.status = 'รอตรวจสอบ';
    return { ok: true, order: order };
  }

  /* ----- การจำลองจัดการสินค้าและคำสั่งซื้อ (Admin Simulation) ----- */
  function saveProductPreview(productId, payload) {
    if (!isAdmin()) {
      return { ok: false, message: 'สิทธิ์ไม่เพียงพอ: เฉพาะผู้ดูแลระบบเท่านั้น' };
    }
    var defaultImg = mockData.createSvgProductArt(
      payload.name.slice(0, 18),
      '#ecfdf5',
      '#15803d',
      '<rect x="16" y="14" width="40" height="40" rx="8"/><circle cx="36" cy="34" r="10"/>'
    );

    if (productId) {
      var existing = getProductById(productId);
      if (!existing) return { ok: false, message: 'ไม่พบสินค้าที่ต้องการแก้ไข' };
      existing.name = payload.name.trim();
      existing.category = payload.category;
      existing.description = payload.description.trim();
      existing.price = Number(payload.price);
      existing.stock = parseInt(payload.stock, 10);
      if (payload.image) existing.image = payload.image;
      return { ok: true, product: existing, mode: 'edit' };
    }

    var newProduct = {
      id: 'P' + String(state.products.length + 1).padStart(3, '0') + '-' + Date.now().toString().slice(-3),
      name: payload.name.trim(),
      category: payload.category,
      description: payload.description.trim(),
      price: Number(payload.price),
      stock: parseInt(payload.stock, 10),
      image: payload.image || defaultImg
    };
    state.products.unshift(newProduct);
    return { ok: true, product: newProduct, mode: 'create' };
  }

  function deleteProductPreview(productId) {
    if (!isAdmin()) {
      return { ok: false, message: 'สิทธิ์ไม่เพียงพอ: เฉพาะผู้ดูแลระบบเท่านั้น' };
    }
    state.products = state.products.filter(function (p) { return p.id !== productId; });
    state.cart = state.cart.filter(function (c) { return c.productId !== productId; });
    return { ok: true };
  }

  function updateOrderStatusPreview(orderId, nextStatus, noteText) {
    if (!isAdmin()) {
      return { ok: false, message: 'สิทธิ์ไม่เพียงพอ: เฉพาะผู้ดูแลระบบเท่านั้น' };
    }
    var order = getOrderById(orderId);
    if (!order) return { ok: false, message: 'ไม่พบคำสั่งซื้อ' };
    if (mockData.ORDER_STATUSES.indexOf(nextStatus) === -1) {
      return { ok: false, message: 'สถานะคำสั่งซื้อไม่ถูกต้อง' };
    }
    order.status = nextStatus;
    if (noteText && order.paymentInfo) {
      order.paymentInfo.note = noteText;
    }
    return { ok: true, order: order };
  }

  function flagOrderPaymentIssuePreview(orderId, reason) {
    if (!isAdmin()) {
      return { ok: false, message: 'สิทธิ์ไม่เพียงพอ: เฉพาะผู้ดูแลระบบเท่านั้น' };
    }
    var order = getOrderById(orderId);
    if (!order) return { ok: false, message: 'ไม่พบคำสั่งซื้อ' };
    if (!order.paymentInfo) {
      order.paymentInfo = {
        paidDate: '-',
        paidTime: '-',
        paidAmount: 0,
        fileName: 'ไม่มีไฟล์แนบ',
        fileType: '',
        previewUrl: '',
        note: ''
      };
    }
    order.paymentInfo.note = 'ผู้ดูแลแจ้งให้ตรวจสอบเพิ่มเติม: ' + reason.trim();
    order.status = 'รอชำระเงิน';
    return { ok: true, order: order };
  }

  function resetDemoData() {
    state.products = clone(mockData.INITIAL_PRODUCTS);
    state.users = clone(mockData.INITIAL_USERS);
    state.orders = clone(mockData.INITIAL_ORDERS);
    state.cart = [{ productId: 'P001', qty: 1 }];
    state.currentUser = null;
    clearDemoSessionUser();
    state.searchQuery = '';
    state.categoryFilter = 'ทั้งหมด';
    state.customerOrderFilter = 'ทั้งหมด';
    state.adminProductSearch = '';
    state.adminOrderSearch = '';
    state.adminOrderFilter = 'ทั้งหมด';
    state.lastOrderPreviewId = null;
  }

  global.ShopApp.state = {
    data: state,
    escapeHtml: escapeHtml,
    formatCurrency: formatCurrency,
    getProductById: getProductById,
    getOrderById: getOrderById,
    getCartDetailedItems: getCartDetailedItems,
    getCartCount: getCartCount,
    getCartSubtotal: getCartSubtotal,
    addToCart: addToCart,
    updateCartQty: updateCartQty,
    removeFromCart: removeFromCart,
    validateCartStock: validateCartStock,
    loginDemo: loginDemo,
    registerDemo: registerDemo,
    logoutDemo: logoutDemo,
    isLoggedIn: isLoggedIn,
    isAdmin: isAdmin,
    createOrderPreview: createOrderPreview,
    submitPaymentPreview: submitPaymentPreview,
    saveProductPreview: saveProductPreview,
    deleteProductPreview: deleteProductPreview,
    updateOrderStatusPreview: updateOrderStatusPreview,
    flagOrderPaymentIssuePreview: flagOrderPaymentIssuePreview,
    resetDemoData: resetDemoData
  };
})(window);
