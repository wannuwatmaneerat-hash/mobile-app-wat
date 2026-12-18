/* =========================================================
   Form Validation: ตรวจสอบความถูกต้องของข้อมูลฝั่ง Client-Side
   แสดงข้อความเตือนใกล้ช่องกรอกข้อมูลที่มีปัญหาตาม Design.md ข้อ 6.1
   ========================================================= */
(function (global) {
  'use strict';

  var MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function isValidThaiPhone(phone) {
    var digits = String(phone || '').replace(/[\s-]/g, '');
    return /^0\d{8,9}$/.test(digits);
  }

  function validateLogin(values) {
    var errors = {};
    if (!String(values.identifier || '').trim()) {
      errors.identifier = 'กรุณากรอกอีเมลหรือชื่อผู้ใช้';
    }
    if (!String(values.password || '')) {
      errors.password = 'กรุณากรอกรหัสผ่าน';
    } else if (String(values.password).length < 6) {
      errors.password = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
    }
    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function validateRegister(values) {
    var errors = {};
    var fullName = String(values.fullName || '').trim();
    var username = String(values.username || '').trim();
    var email = String(values.email || '').trim();
    var phone = String(values.phone || '').trim();
    var password = String(values.password || '');
    var confirmPassword = String(values.confirmPassword || '');

    if (fullName.length < 2) {
      errors.fullName = 'กรุณากรอกชื่อ-นามสกุลอย่างน้อย 2 ตัวอักษร';
    }
    if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) {
      errors.username = 'ชื่อผู้ใช้ต้องเป็นตัวอักษรภาษาอังกฤษ ตัวเลข หรือ _ ความยาว 4–20 ตัว';
    }
    if (!isValidEmail(email)) {
      errors.email = 'รูปแบบอีเมลไม่ถูกต้อง (เช่น name@example.com)';
    }
    if (!isValidThaiPhone(phone)) {
      errors.phone = 'กรุณากรอกเบอร์โทรศัพท์ขึ้นต้นด้วย 0 จำนวน 9–10 หลัก';
    }
    if (password.length < 6 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      errors.password = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร และมีทั้งตัวอักษรกับตัวเลข';
    }
    if (confirmPassword !== password || !confirmPassword) {
      errors.confirmPassword = 'ยืนยันรหัสผ่านไม่ตรงกับรหัสผ่าน';
    }
    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function validateCheckout(values) {
    var errors = {};
    if (String(values.recipientName || '').trim().length < 2) {
      errors.recipientName = 'กรุณากรอกชื่อผู้รับอย่างน้อย 2 ตัวอักษร';
    }
    if (!isValidThaiPhone(values.phone)) {
      errors.phone = 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (ขึ้นต้นด้วย 0 จำนวน 9–10 หลัก)';
    }
    if (String(values.address || '').trim().length < 10) {
      errors.address = 'กรุณากรอกที่อยู่จัดส่งอย่างน้อย 10 ตัวอักษรให้ครบถ้วน';
    }
    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function validatePayment(values, file, expectedTotal) {
    var errors = {};
    if (!String(values.paidDate || '').trim()) {
      errors.paidDate = 'กรุณาระบุวันที่ชำระเงิน';
    }
    if (!String(values.paidTime || '').trim()) {
      errors.paidTime = 'กรุณาระบุเวลาที่ชำระเงิน';
    }
    var amount = Number(values.paidAmount);
    if (!values.paidAmount || Number.isNaN(amount) || amount <= 0) {
      errors.paidAmount = 'กรุณากรอกจำนวนเงินที่ชำระมากกว่า 0 บาท';
    } else if (expectedTotal && amount !== Number(expectedTotal)) {
      errors.paidAmount = 'จำนวนเงินที่ชำระต้องตรงกับยอดที่ต้องชำระ (' + Number(expectedTotal).toLocaleString('th-TH') + ' บาท)';
    }

    if (!file) {
      errors.slipFile = 'กรุณาแนบหลักฐานการชำระเงิน (JPG, PNG หรือ PDF)';
    } else {
      var allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (allowedTypes.indexOf(file.type) === -1) {
        errors.slipFile = 'รองรับเฉพาะไฟล์ JPG, PNG หรือ PDF เท่านั้น';
      } else if (file.size > MAX_FILE_SIZE_BYTES) {
        errors.slipFile = 'ขนาดไฟล์ต้องไม่เกิน 5 MB';
      }
    }
    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function validateProductForm(values, imageFile) {
    var errors = {};
    if (String(values.name || '').trim().length < 2) {
      errors.name = 'กรุณากรอกชื่อสินค้าอย่างน้อย 2 ตัวอักษร';
    }
    if (!String(values.category || '').trim()) {
      errors.category = 'กรุณาเลือกหมวดหมู่สินค้า';
    }
    if (String(values.description || '').trim().length < 5) {
      errors.description = 'กรุณากรอกรายละเอียดสินค้าอย่างน้อย 5 ตัวอักษร';
    }
    var price = Number(values.price);
    if (values.price === '' || Number.isNaN(price) || price <= 0) {
      errors.price = 'ราคาสินค้าต้องมากกว่า 0 บาท';
    }
    var stockNum = Number(values.stock);
    if (values.stock === '' || Number.isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
      errors.stock = 'จำนวนคงเหลือต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป';
    }
    if (imageFile) {
      var allowedImg = ['image/jpeg', 'image/png'];
      if (allowedImg.indexOf(imageFile.type) === -1) {
        errors.productImage = 'รูปภาพสินค้าต้องเป็นไฟล์ JPG หรือ PNG เท่านั้น';
      } else if (imageFile.size > MAX_FILE_SIZE_BYTES) {
        errors.productImage = 'ขนาดรูปภาพต้องไม่เกิน 5 MB';
      }
    }
    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function validateIssueNote(note) {
    var trimmed = String(note || '').trim();
    if (trimmed.length < 5) {
      return { valid: false, message: 'กรุณาระบุสาเหตุหรือข้อความแจ้งตรวจสอบเพิ่มเติมอย่างน้อย 5 ตัวอักษร' };
    }
    return { valid: true };
  }

  function applyFieldErrors(formEl, errors) {
    if (!formEl) return;
    var allErrorEls = formEl.querySelectorAll('[data-error-for]');
    allErrorEls.forEach(function (errEl) {
      var fieldName = errEl.getAttribute('data-error-for');
      var message = errors[fieldName] || '';
      errEl.textContent = message;
      var input = formEl.querySelector('[name="' + fieldName + '"]');
      if (input) {
        if (message) {
          input.classList.add('is-invalid');
          input.setAttribute('aria-invalid', 'true');
        } else {
          input.classList.remove('is-invalid');
          input.removeAttribute('aria-invalid');
        }
      }
    });

    var firstInvalid = formEl.querySelector('.is-invalid');
    if (firstInvalid) {
      firstInvalid.focus();
    }
  }

  function bindLiveErrorClear(formEl) {
    if (!formEl) return;
    formEl.addEventListener('input', function (event) {
      var target = event.target;
      if (!target || !target.name) return;
      target.classList.remove('is-invalid');
      target.removeAttribute('aria-invalid');
      var errEl = formEl.querySelector('[data-error-for="' + target.name + '"]');
      if (errEl) errEl.textContent = '';
    });
  }

  global.ShopApp = global.ShopApp || {};
  global.ShopApp.validation = {
    validateLogin: validateLogin,
    validateRegister: validateRegister,
    validateCheckout: validateCheckout,
    validatePayment: validatePayment,
    validateProductForm: validateProductForm,
    validateIssueNote: validateIssueNote,
    applyFieldErrors: applyFieldErrors,
    bindLiveErrorClear: bindLiveErrorClear
  };
})(window);
