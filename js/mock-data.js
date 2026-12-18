/* =========================================================
   Mock Data: ข้อมูลจำลองแทน Database สำหรับการทดสอบ Frontend
   หมายเหตุ: ข้อมูลทั้งหมดนี้เป็นข้อมูลตัวอย่างในหน่วยความจำเท่านั้น
   ========================================================= */
(function (global) {
  'use strict';

  function createSvgProductArt(title, bgHex, accentHex, iconPath) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">' +
      '<rect width="320" height="240" fill="' + bgHex + '"/>' +
      '<circle cx="160" cy="108" r="54" fill="' + accentHex + '" opacity="0.16"/>' +
      '<g transform="translate(124,72)" fill="none" stroke="' + accentHex + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
      iconPath +
      '</g>' +
      '<text x="160" y="198" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="' + accentHex + '">' +
      title +
      '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function createMockSlipSvg(orderCode, amountText) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400">' +
      '<rect width="320" height="400" rx="12" fill="#f3faf6" stroke="#a7d7bc" stroke-width="2"/>' +
      '<rect x="0" y="0" width="320" height="56" rx="12" fill="#15803d"/>' +
      '<text x="160" y="34" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="#ffffff">สลิปโอนเงินจำลอง (ตัวอย่าง)</text>' +
      '<text x="24" y="94" font-family="sans-serif" font-size="13" fill="#335542">อ้างอิงคำสั่งซื้อ:</text>' +
      '<text x="24" y="116" font-family="sans-serif" font-size="16" font-weight="700" fill="#0d2618">' + orderCode + '</text>' +
      '<line x1="24" y1="136" x2="296" y2="136" stroke="#d5ebde" stroke-dasharray="4 4"/>' +
      '<text x="24" y="168" font-family="sans-serif" font-size="13" fill="#335542">โอนไปยังบัญชีตัวอย่าง:</text>' +
      '<text x="24" y="190" font-family="sans-serif" font-size="14" font-weight="600" fill="#0d2618">ธนาคารตัวอย่าง (000-0-00000-0)</text>' +
      '<text x="24" y="212" font-family="sans-serif" font-size="13" fill="#335542">ชื่อบัญชี: ร้านค้าตัวอย่าง จำกัด</text>' +
      '<line x1="24" y1="234" x2="296" y2="234" stroke="#d5ebde" stroke-dasharray="4 4"/>' +
      '<text x="24" y="268" font-family="sans-serif" font-size="13" fill="#335542">จำนวนเงิน:</text>' +
      '<text x="24" y="298" font-family="sans-serif" font-size="24" font-weight="700" fill="#15803d">' + amountText + '</text>' +
      '<rect x="24" y="330" width="272" height="44" rx="8" fill="#ecfdf5" stroke="#bbf7d0"/>' +
      '<text x="160" y="357" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#15803d">ภาพจำลองสำหรับทดสอบ UI เท่านั้น</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  var ORDER_STATUSES = [
    'รอชำระเงิน',
    'รอตรวจสอบ',
    'กำลังเตรียมสินค้า',
    'จัดส่งแล้ว',
    'สำเร็จ'
  ];

  var STORE_CONFIG = {
    storeName: 'ร้านค้าตัวอย่าง',
    storeSubtitle: 'อุปกรณ์ไอทีและเครื่องเขียนออนไลน์',
    // อัตราค่าจัดส่งคงที่สำหรับโหมดจำลอง (ปรับแก้ได้จากจุดเดียว)
    fixedShippingFee: 50,
    shippingLabel: 'ค่าจัดส่งอัตราคงที่ (ตัวอย่าง)',
    paymentChannelSample: {
      bankName: 'ธนาคารตัวอย่าง (กสิกร/ไทยพาณิชย์ จำลอง)',
      accountNo: '000-0-00000-0',
      accountName: 'ร้านค้าตัวอย่าง (สำหรับทดสอบ Frontend)',
      promptPay: '0000000000'
    }
  };

  var INITIAL_PRODUCTS = [
    {
      id: 'P001',
      name: 'เมาส์ไร้สาย Ergonomic รุ่น M1',
      category: 'อุปกรณ์ไอที',
      price: 590,
      stock: 15,
      description: 'เมาส์ไร้สายเชื่อมต่อ Dual Mode (Bluetooth / USB Receiver) ปรับ DPI ได้ 3 ระดับ เสียงคลิกเงียบ เหมาะกับการทำงานทุกวัน',
      image: createSvgProductArt('Wireless Mouse', '#ecfdf5', '#15803d', '<rect x="18" y="6" width="36" height="58" rx="18"/><line x1="36" y1="16" x2="36" y2="28"/>')
    },
    {
      id: 'P002',
      name: 'คีย์บอร์ดบลูทูธพกพา 78 ปุ่ม',
      category: 'อุปกรณ์ไอที',
      price: 1290,
      stock: 8,
      description: 'คีย์บอร์ดไร้สายขนาดกะทัดรัด รองรับสลับอุปกรณ์ได้สูงสุด 3 เครื่อง น้ำหนักเบา ใช้งานได้ทั้งมือถือ แท็บเล็ต และคอมพิวเตอร์',
      image: createSvgProductArt('Bluetooth Keyboard', '#f0fdf4', '#047857', '<rect x="4" y="18" width="64" height="36" rx="6"/><line x1="14" y1="30" x2="58" y2="30"/><line x1="18" y1="42" x2="54" y2="42"/>')
    },
    {
      id: 'P003',
      name: 'แท่นวางโน้ตบุ๊กอะลูมิเนียมพับได้',
      category: 'อุปกรณ์ไอที',
      price: 450,
      stock: 12,
      description: 'ขาตั้งโน้ตบุ๊กปรับระดับได้ 6 ระดับ ช่วยลดอาการปวดคอ ระบายความร้อนได้ดี พับเก็บพกพาสะดวก',
      image: createSvgProductArt('Laptop Stand', '#dcfce7', '#166534', '<polyline points="10,56 36,20 62,56"/><line x1="16" y1="48" x2="56" y2="48"/>')
    },
    {
      id: 'P004',
      name: 'สมุดโน้ตปกแข็ง Grid A5 (160 หน้า)',
      category: 'เครื่องเขียน',
      price: 185,
      stock: 25,
      description: 'กระดาษถนอมสายตา 100 แกรม หมึกไม่ซึมทะลุหน้าหลัง เหมาะสำหรับจดบันทึกการประชุมและวางแผนงาน',
      image: createSvgProductArt('Grid Notebook A5', '#f0fdf4', '#15803d', '<rect x="14" y="8" width="44" height="56" rx="4"/><line x1="24" y1="8" x2="24" y2="64"/><line x1="32" y1="24" x2="48" y2="24"/><line x1="32" y1="36" x2="48" y2="36"/>')
    },
    {
      id: 'P005',
      name: 'ชุดปากกาเจล 0.5 มม. (แพ็ก 6 สี)',
      category: 'เครื่องเขียน',
      price: 120,
      stock: 3,
      description: 'ปากกาเจลเขียนลื่น แห้งไว สีคมชัด ประกอบด้วยสีดำ น้ำเงิน แดง เขียว ม่วง และฟ้า สำหรับงานเอกสารและสรุปโน้ต',
      image: createSvgProductArt('Gel Pen Set (6)', '#fffbeb', '#b45309', '<line x1="16" y1="56" x2="52" y2="20"/><polygon points="52,20 58,14 62,18 56,24"/><line x1="12" y1="60" x2="18" y2="54"/>')
    },
    {
      id: 'P006',
      name: 'สายชาร์จ USB-C Fast Charge 1.5 ม.',
      category: 'อุปกรณ์ไอที',
      price: 250,
      stock: 0,
      description: 'สายถักไนลอนแข็งแรง รองรับกำลังไฟสูงสุด 60W (สินค้าจำลองสถานะหมดสต็อกเพื่อทดสอบการตรวจสอบจำนวนคงเหลือ)',
      image: createSvgProductArt('USB-C Cable 60W', '#fef2f2', '#b91c1c', '<rect x="24" y="10" width="24" height="14" rx="3"/><line x1="36" y1="24" x2="36" y2="58"/><circle cx="36" cy="58" r="4"/>')
    }
  ];

  var INITIAL_USERS = [
    {
      id: 'U-CUST-01',
      username: 'customer1',
      email: 'customer@example.com',
      password: 'Password123',
      fullName: 'สมชาย ใจดี (ลูกค้าตัวอย่าง)',
      phone: '0812345678',
      defaultAddress: '99/12 ถนนพหลโยธิน เขตจตุจักร กรุงเทพมหานคร 10900',
      role: 'customer'
    },
    {
      id: 'U-ADMIN-01',
      username: 'admin',
      email: 'admin@example.com',
      password: 'Admin123',
      fullName: 'ผู้ดูแลระบบ (ร้านค้าตัวอย่าง)',
      phone: '0890000000',
      defaultAddress: '-',
      role: 'admin'
    }
  ];

  var INITIAL_ORDERS = [
    {
      id: 'ORDER-2026-0001',
      userId: 'U-CUST-01',
      customerName: 'สมชาย ใจดี (ลูกค้าตัวอย่าง)',
      phone: '0812345678',
      address: '99/12 ถนนพหลโยธิน เขตจตุจักร กรุงเทพมหานคร 10900',
      createdAt: '2026-12-02 10:15',
      items: [
        { productId: 'P001', name: 'เมาส์ไร้สาย Ergonomic รุ่น M1', price: 590, qty: 1 },
        { productId: 'P004', name: 'สมุดโน้ตปกแข็ง Grid A5 (160 หน้า)', price: 185, qty: 2 }
      ],
      subtotal: 960,
      shippingFee: 50,
      total: 1010,
      status: 'รอตรวจสอบ',
      paymentInfo: {
        paidDate: '2026-12-02',
        paidTime: '10:30',
        paidAmount: 1010,
        fileName: 'mock-slip-0001.svg',
        fileType: 'image/svg+xml',
        previewUrl: createMockSlipSvg('#ORDER-2026-0001', '1,010 บาท'),
        note: ''
      }
    },
    {
      id: 'ORDER-2026-0002',
      userId: 'U-CUST-01',
      customerName: 'สมชาย ใจดี (ลูกค้าตัวอย่าง)',
      phone: '0812345678',
      address: '99/12 ถนนพหลโยธิน เขตจตุจักร กรุงเทพมหานคร 10900',
      createdAt: '2026-12-03 09:20',
      items: [
        { productId: 'P002', name: 'คีย์บอร์ดบลูทูธพกพา 78 ปุ่ม', price: 1290, qty: 1 }
      ],
      subtotal: 1290,
      shippingFee: 50,
      total: 1340,
      status: 'รอชำระเงิน',
      paymentInfo: null
    },
    {
      id: 'ORDER-2026-0003',
      userId: 'U-CUST-01',
      customerName: 'สมชาย ใจดี (ลูกค้าตัวอย่าง)',
      phone: '0812345678',
      address: '99/12 ถนนพหลโยธิน เขตจตุจักร กรุงเทพมหานคร 10900',
      createdAt: '2026-12-01 14:40',
      items: [
        { productId: 'P003', name: 'แท่นวางโน้ตบุ๊กอะลูมิเนียมพับได้', price: 450, qty: 1 }
      ],
      subtotal: 450,
      shippingFee: 50,
      total: 500,
      status: 'จัดส่งแล้ว',
      paymentInfo: {
        paidDate: '2026-12-01',
        paidTime: '15:05',
        paidAmount: 500,
        fileName: 'mock-slip-0003.svg',
        fileType: 'image/svg+xml',
        previewUrl: createMockSlipSvg('#ORDER-2026-0003', '500 บาท'),
        note: 'ตรวจสอบหลักฐานตัวอย่างแล้ว'
      }
    }
  ];

  global.ShopApp = global.ShopApp || {};
  global.ShopApp.mockData = {
    ORDER_STATUSES: ORDER_STATUSES,
    STORE_CONFIG: STORE_CONFIG,
    INITIAL_PRODUCTS: INITIAL_PRODUCTS,
    INITIAL_USERS: INITIAL_USERS,
    INITIAL_ORDERS: INITIAL_ORDERS,
    createSvgProductArt: createSvgProductArt
  };
})(window);
