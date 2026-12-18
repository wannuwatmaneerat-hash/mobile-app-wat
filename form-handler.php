<?php
/**
 * =========================================================
 * PHP Form Handler (Vanilla PHP - ไม่ใช้ Framework / ไม่ใช้ Database)
 * หน้าที่:
 *   1. รับข้อมูลจาก Form ผ่านเมธอด POST (และไฟล์ผ่าน $_FILES)
 *   2. ตรวจสอบความถูกต้องของข้อมูลฝั่ง Server (Server-Side Validation)
 *   3. แสดงผลข้อมูลที่ผู้ใช้ส่งมาอย่างปลอดภัยด้วย htmlspecialchars()
 *
 * หมายเหตุสำคัญ:
 *   ไฟล์นี้เป็นตัวอย่างการรับ-ตรวจ-แสดงผลข้อมูลเท่านั้น
 *   "ไม่มีการบันทึกลงฐานข้อมูลจริง หรือเก็บไฟล์ถาวรลง Server"
 * =========================================================
 */

declare(strict_types=1);

// กำหนดให้ตอบกลับเป็น HTML UTF-8 รองรับภาษาไทย
header('Content-Type: text/html; charset=UTF-8');

/**
 * แปลงอักขระพิเศษในข้อความของผู้ใช้ให้เป็น HTML Entities
 * ป้องกันช่องโหว่ XSS (Cross-Site Scripting) ก่อนแสดงผลในหน้าเว็บ
 */
function e(mixed $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

/**
 * อ่านค่าจาก $_POST อย่างปลอดภัย (ป้องกันกรณีผู้ใช้ส่งค่าแบบ Array เข้ามา)
 */
function postValue(string $key, string $default = ''): string
{
    if (!isset($_POST[$key]) || is_array($_POST[$key])) {
        return $default;
    }
    return trim((string) $_POST[$key]);
}

/**
 * อ่านค่าจาก $_POST โดยไม่ตัดช่องว่าง (เหมาะกับรหัสผ่าน)
 */
function postRaw(string $key): string
{
    if (!isset($_POST[$key]) || is_array($_POST[$key])) {
        return '';
    }
    return (string) $_POST[$key];
}

/**
 * นับความยาวตัวอักษรรองรับภาษาไทย (UTF-8)
 */
function textLength(string $text): int
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($text, 'UTF-8');
    }
    return strlen($text);
}

/**
 * ตรวจสอบรูปแบบเบอร์โทรศัพท์ไทย (ขึ้นต้นด้วย 0 จำนวน 9-10 หลัก)
 */
function isValidThaiPhone(string $phone): bool
{
    $digits = preg_replace('/[\s-]+/', '', $phone) ?? '';
    return preg_match('/^0\d{8,9}$/', $digits) === 1;
}

/**
 * ตรวจสอบไฟล์ที่อัปโหลดผ่าน $_FILES ฝั่ง Server
 *
 * @param string               $fieldName    ชื่อ input[type="file"]
 * @param array<string,string> $allowedMimes แผนที่ MIME Type => ชื่อแสดงผล
 * @param int                  $maxBytes     ขนาดสูงสุด (ไบต์)
 * @param bool                 $required     บังคับต้องอัปโหลดหรือไม่
 * @return array{ok:bool, error:string, file:array<string,mixed>|null}
 */
function validateUploadedFile(string $fieldName, array $allowedMimes, int $maxBytes, bool $required): array
{
    if (!isset($_FILES[$fieldName]) || !is_array($_FILES[$fieldName])) {
        return $required
            ? ['ok' => false, 'error' => 'กรุณาแนบไฟล์หลักฐานที่ต้องการส่ง', 'file' => null]
            : ['ok' => true, 'error' => '', 'file' => null];
    }

    $file = $_FILES[$fieldName];
    $uploadError = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);

    if ($uploadError === UPLOAD_ERR_NO_FILE) {
        return $required
            ? ['ok' => false, 'error' => 'กรุณาเลือกไฟล์ก่อนกดส่งฟอร์ม', 'file' => null]
            : ['ok' => true, 'error' => '', 'file' => null];
    }

    if ($uploadError !== UPLOAD_ERR_OK) {
        $errorMessages = [
            UPLOAD_ERR_INI_SIZE   => 'ไฟล์มีขนาดใหญ่เกินค่าที่ PHP (php.ini) กำหนดไว้',
            UPLOAD_ERR_FORM_SIZE  => 'ไฟล์มีขนาดใหญ่เกินขนาดที่ฟอร์มกำหนด',
            UPLOAD_ERR_PARTIAL    => 'อัปโหลดไฟล์ไม่สมบูรณ์ กรุณาลองใหม่อีกครั้ง',
            UPLOAD_ERR_NO_TMP_DIR => 'ไม่พบโฟลเดอร์ชั่วคราวของ Server สำหรับรับไฟล์',
            UPLOAD_ERR_CANT_WRITE => 'Server ไม่สามารถเขียนไฟล์ชั่วคราวได้',
            UPLOAD_ERR_EXTENSION  => 'การอัปโหลดถูกหยุดโดยส่วนขยายของ PHP',
        ];
        return [
            'ok'    => false,
            'error' => $errorMessages[$uploadError] ?? 'เกิดข้อผิดพลาดระหว่างอัปโหลดไฟล์',
            'file'  => null,
        ];
    }

    $fileSize = (int) ($file['size'] ?? 0);
    if ($fileSize <= 0) {
        return ['ok' => false, 'error' => 'ไฟล์ที่ส่งมาไม่มีข้อมูล (0 ไบต์)', 'file' => null];
    }
    if ($fileSize > $maxBytes) {
        $maxMb = round($maxBytes / (1024 * 1024), 1);
        return ['ok' => false, 'error' => "ขนาดไฟล์ต้องไม่เกิน {$maxMb} MB", 'file' => null];
    }

    $tmpName = (string) ($file['tmp_name'] ?? '');
    $detectedMime = (string) ($file['type'] ?? '');
    if ($tmpName !== '' && is_uploaded_file($tmpName) && function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        if ($finfo !== false) {
            $mimeFromFile = finfo_file($finfo, $tmpName);
            finfo_close($finfo);
            if (is_string($mimeFromFile) && $mimeFromFile !== '') {
                $detectedMime = $mimeFromFile;
            }
        }
    }

    if (!array_key_exists($detectedMime, $allowedMimes)) {
        $allowedLabels = implode(', ', array_unique(array_values($allowedMimes)));
        return [
            'ok'    => false,
            'error' => "ชนิดไฟล์ไม่รองรับ (รองรับเฉพาะ {$allowedLabels})",
            'file'  => null,
        ];
    }

    return [
        'ok'    => true,
        'error' => '',
        'file'  => [
            'name'      => (string) ($file['name'] ?? 'unknown'),
            'mime'      => $detectedMime,
            'typeLabel' => $allowedMimes[$detectedMime],
            'sizeBytes' => $fileSize,
            'sizeKb'    => number_format($fileSize / 1024, 2) . ' KB',
        ],
    ];
}

/**
 * ตรวจสอบความปลอดภัยของ return_hash เพื่อป้องกัน Open Redirect / XSS
 */
function sanitizeReturnHash(string $rawHash): string
{
    if ($rawHash === '' || !str_starts_with($rawHash, '#/')) {
        return '#/';
    }
    // อนุญาตเฉพาะอักขระที่พบได้ใน Hash Route ปกติ
    $cleaned = preg_replace('/[^a-zA-Z0-9#\/_\-?=&.%]/', '', $rawHash) ?? '#/';
    return str_starts_with($cleaned, '#/') ? $cleaned : '#/';
}

/**
 * สร้างหน้ากากรหัสผ่านเพื่อไม่ให้แสดงรหัสผ่านจริงออกทางหน้าจอ
 */
function maskSecret(string $secret): string
{
    $len = textLength($secret);
    return str_repeat('•', min($len, 12)) . " ({$len} ตัวอักษร — ซ่อนเพื่อความปลอดภัย)";
}

// =========================================================
// ส่วนประมวลผลคำขอ (Request Processing)
// =========================================================

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

$requestMethod = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$formType = postValue('form_type');
$returnHash = sanitizeReturnHash(postValue('return_hash', '#/'));
$backUrl = 'index.html' . $returnHash;

$formTitle = 'ระบบรับข้อมูลฟอร์ม (PHP Form Handler)';
$errors = [];
$submittedRows = [];
$isProcessed = false;

if ($requestMethod === 'POST') {
    switch ($formType) {
        case 'login':
            $formTitle = 'ผลลัพธ์การส่งฟอร์ม: เข้าสู่ระบบ';
            $identifier = postValue('identifier');
            $password = postRaw('password');

            if ($identifier === '') {
                $errors['identifier'] = 'กรุณากรอกอีเมลหรือชื่อผู้ใช้';
            }
            if ($password === '') {
                $errors['password'] = 'กรุณากรอกรหัสผ่าน';
            } elseif (textLength($password) < 6) {
                $errors['password'] = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
            }

            if ($errors === []) {
                $isProcessed = true;
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'เข้าสู่ระบบ (Login)'],
                    ['label' => 'อีเมล หรือ ชื่อผู้ใช้', 'value' => $identifier],
                    ['label' => 'รหัสผ่าน', 'value' => maskSecret($password)],
                ];
            }
            break;

        case 'register':
            $formTitle = 'ผลลัพธ์การส่งฟอร์ม: สมัครสมาชิก';
            $fullName = postValue('fullName');
            $username = postValue('username');
            $email = postValue('email');
            $phone = postValue('phone');
            $password = postRaw('password');
            $confirmPassword = postRaw('confirmPassword');

            if (textLength($fullName) < 2) {
                $errors['fullName'] = 'กรุณากรอกชื่อ-นามสกุลอย่างน้อย 2 ตัวอักษร';
            }
            if (preg_match('/^[a-zA-Z0-9_]{4,20}$/', $username) !== 1) {
                $errors['username'] = 'ชื่อผู้ใช้ต้องเป็นภาษาอังกฤษ ตัวเลข หรือ _ ความยาว 4–20 ตัว';
            }
            if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
                $errors['email'] = 'รูปแบบอีเมลไม่ถูกต้อง (เช่น name@example.com)';
            }
            if (!isValidThaiPhone($phone)) {
                $errors['phone'] = 'กรุณากรอกเบอร์โทรศัพท์ขึ้นต้นด้วย 0 จำนวน 9–10 หลัก';
            }
            if (
                textLength($password) < 6 ||
                preg_match('/[A-Za-z]/', $password) !== 1 ||
                preg_match('/\d/', $password) !== 1
            ) {
                $errors['password'] = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร และมีทั้งตัวอักษรกับตัวเลข';
            }
            if ($confirmPassword === '' || $confirmPassword !== $password) {
                $errors['confirmPassword'] = 'ยืนยันรหัสผ่านไม่ตรงกับรหัสผ่าน';
            }

            if ($errors === []) {
                $isProcessed = true;
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'สมัครสมาชิก (Register)'],
                    ['label' => 'ชื่อ-นามสกุล', 'value' => $fullName],
                    ['label' => 'ชื่อผู้ใช้ (Username)', 'value' => $username],
                    ['label' => 'อีเมล', 'value' => $email],
                    ['label' => 'เบอร์โทรศัพท์', 'value' => $phone],
                    ['label' => 'รหัสผ่าน', 'value' => maskSecret($password)],
                ];
            }
            break;

        case 'checkout':
            $formTitle = 'ผลลัพธ์การส่งฟอร์ม: ตรวจสอบคำสั่งซื้อ';
            $recipientName = postValue('recipientName');
            $phone = postValue('phone');
            $address = postValue('address');
            $itemsSummary = postValue('items_summary', '-');
            $total = postValue('total', '0');

            if (textLength($recipientName) < 2) {
                $errors['recipientName'] = 'กรุณากรอกชื่อผู้รับอย่างน้อย 2 ตัวอักษร';
            }
            if (!isValidThaiPhone($phone)) {
                $errors['phone'] = 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (ขึ้นต้นด้วย 0 จำนวน 9–10 หลัก)';
            }
            if (textLength($address) < 10) {
                $errors['address'] = 'กรุณากรอกที่อยู่จัดส่งอย่างน้อย 10 ตัวอักษรให้ครบถ้วน';
            }

            if ($errors === []) {
                $isProcessed = true;
                $formattedTotal = is_numeric($total)
                    ? number_format((float) $total, 2) . ' บาท'
                    : $total;

                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'ยืนยันคำสั่งซื้อ (Checkout)'],
                    ['label' => 'ชื่อผู้รับ', 'value' => $recipientName],
                    ['label' => 'เบอร์โทรศัพท์', 'value' => $phone],
                    ['label' => 'ที่อยู่จัดส่ง', 'value' => $address],
                    ['label' => 'รายการสินค้าที่ส่งมา', 'value' => $itemsSummary],
                    ['label' => 'ยอดชำระรวม (อ้างอิง)', 'value' => $formattedTotal],
                ];
            }
            break;

        case 'payment':
            $formTitle = 'ผลลัพธ์การส่งฟอร์ม: แจ้งชำระเงิน';
            $orderId = postValue('order_id', '-');
            $expectedTotal = postValue('expected_total');
            $paidDate = postValue('paidDate');
            $paidTime = postValue('paidTime');
            $paidAmountRaw = postValue('paidAmount');

            if ($paidDate === '' || preg_match('/^\d{4}-\d{2}-\d{2}$/', $paidDate) !== 1) {
                $errors['paidDate'] = 'กรุณาระบุวันที่ชำระเงินให้ถูกต้อง';
            }
            if ($paidTime === '' || preg_match('/^\d{2}:\d{2}(:\d{2})?$/', $paidTime) !== 1) {
                $errors['paidTime'] = 'กรุณาระบุเวลาที่ชำระเงินให้ถูกต้อง';
            }

            if ($paidAmountRaw === '' || !is_numeric($paidAmountRaw) || (float) $paidAmountRaw <= 0) {
                $errors['paidAmount'] = 'กรุณากรอกจำนวนเงินที่ชำระมากกว่า 0 บาท';
            } elseif (
                $expectedTotal !== '' &&
                is_numeric($expectedTotal) &&
                abs((float) $paidAmountRaw - (float) $expectedTotal) > 0.001
            ) {
                $expectedFormatted = number_format((float) $expectedTotal, 2);
                $errors['paidAmount'] = "จำนวนเงินที่ชำระต้องตรงกับยอดที่ต้องชำระ ({$expectedFormatted} บาท)";
            }

            $slipCheck = validateUploadedFile(
                'slipFile',
                [
                    'image/jpeg'      => 'รูปภาพ JPG',
                    'image/png'       => 'รูปภาพ PNG',
                    'application/pdf' => 'เอกสาร PDF',
                ],
                MAX_UPLOAD_BYTES,
                true
            );
            if (!$slipCheck['ok']) {
                $errors['slipFile'] = $slipCheck['error'];
            }

            if ($errors === []) {
                $isProcessed = true;
                $fileInfo = $slipCheck['file'];
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'แจ้งชำระเงิน (Payment)'],
                    ['label' => 'เลขที่คำสั่งซื้อ', 'value' => $orderId],
                    ['label' => 'วันที่ชำระเงิน', 'value' => $paidDate],
                    ['label' => 'เวลาชำระเงิน', 'value' => $paidTime],
                    ['label' => 'จำนวนเงินที่ชำระ', 'value' => number_format((float) $paidAmountRaw, 2) . ' บาท'],
                    [
                        'label' => 'ไฟล์หลักฐานที่แนบ',
                        'value' => $fileInfo !== null
                            ? "{$fileInfo['name']} ({$fileInfo['typeLabel']}, {$fileInfo['sizeKb']})"
                            : '-',
                    ],
                ];
            }
            break;

        case 'admin_product':
            $formTitle = 'ผลลัพธ์การส่งฟอร์ม: จัดการสินค้า (ผู้ดูแล)';
            $mode = postValue('mode', 'create');
            $productId = postValue('product_id', '-');
            $name = postValue('name');
            $category = postValue('category');
            $description = postValue('description');
            $priceRaw = postValue('price');
            $stockRaw = postValue('stock');
            $allowedCategories = ['อุปกรณ์ไอที', 'เครื่องเขียน'];

            if (textLength($name) < 2) {
                $errors['name'] = 'กรุณากรอกชื่อสินค้าอย่างน้อย 2 ตัวอักษร';
            }
            if (!in_array($category, $allowedCategories, true)) {
                $errors['category'] = 'กรุณาเลือกหมวดหมู่สินค้าให้ถูกต้อง';
            }
            if (textLength($description) < 5) {
                $errors['description'] = 'กรุณากรอกรายละเอียดสินค้าอย่างน้อย 5 ตัวอักษร';
            }
            if ($priceRaw === '' || !is_numeric($priceRaw) || (float) $priceRaw <= 0) {
                $errors['price'] = 'ราคาสินค้าต้องมากกว่า 0 บาท';
            }
            if (
                $stockRaw === '' ||
                filter_var($stockRaw, FILTER_VALIDATE_INT) === false ||
                (int) $stockRaw < 0
            ) {
                $errors['stock'] = 'จำนวนคงเหลือต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป';
            }

            $imgCheck = validateUploadedFile(
                'productImage',
                [
                    'image/jpeg' => 'รูปภาพ JPG',
                    'image/png'  => 'รูปภาพ PNG',
                ],
                MAX_UPLOAD_BYTES,
                false // รูปสินค้าไม่บังคับอัปโหลดใหม่ทุกครั้ง
            );
            if (!$imgCheck['ok']) {
                $errors['productImage'] = $imgCheck['error'];
            }

            if ($errors === []) {
                $isProcessed = true;
                $fileInfo = $imgCheck['file'];
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => $mode === 'edit' ? 'แก้ไขสินค้า (Admin)' : 'เพิ่มสินค้าใหม่ (Admin)'],
                    ['label' => 'รหัสสินค้า (ถ้ามี)', 'value' => $productId !== '' ? $productId : '-'],
                    ['label' => 'ชื่อสินค้า', 'value' => $name],
                    ['label' => 'หมวดหมู่', 'value' => $category],
                    ['label' => 'รายละเอียดสินค้า', 'value' => $description],
                    ['label' => 'ราคา', 'value' => number_format((float) $priceRaw, 2) . ' บาท'],
                    ['label' => 'จำนวนคงเหลือ', 'value' => (int) $stockRaw . ' ชิ้น'],
                    [
                        'label' => 'ไฟล์รูปภาพสินค้า',
                        'value' => $fileInfo !== null
                            ? "{$fileInfo['name']} ({$fileInfo['typeLabel']}, {$fileInfo['sizeKb']})"
                            : 'ไม่ได้อัปโหลดไฟล์ใหม่',
                    ],
                ];
            }
            break;

        case 'admin_status':
            $formTitle = 'ผลลัพธ์การส่งฟอร์ม: อัปเดตสถานะคำสั่งซื้อ (ผู้ดูแล)';
            $orderId = postValue('order_id', '-');
            $status = postValue('status');
            $allowedStatuses = [
                'รอชำระเงิน',
                'รอตรวจสอบ',
                'กำลังเตรียมสินค้า',
                'จัดส่งแล้ว',
                'สำเร็จ',
            ];

            if (!in_array($status, $allowedStatuses, true)) {
                $errors['status'] = 'สถานะคำสั่งซื้อที่เลือกไม่ถูกต้อง';
            }

            if ($errors === []) {
                $isProcessed = true;
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'เปลี่ยนสถานะคำสั่งซื้อ (Admin)'],
                    ['label' => 'เลขที่คำสั่งซื้อ', 'value' => $orderId],
                    ['label' => 'สถานะที่ส่งมา', 'value' => $status],
                ];
            }
            break;

        default:
            $errors['form_type'] = 'ไม่รู้จักประเภทฟอร์มที่ส่งมา หรือข้อมูล form_type ไม่ถูกต้อง';
            break;
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($formTitle) ?> | ร้านค้าตัวอย่าง</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/components.css">
</head>
<body>
  <div class="demo-ribbon" role="status" aria-live="polite">
    <span class="demo-ribbon__badge">PHP FORM HANDLER</span>
    <span>รับและตรวจสอบข้อมูลฝั่ง Server ด้วย Vanilla PHP — ยังไม่มีการบันทึกลง Database จริง</span>
  </div>

  <div class="app-shell">
    <header class="app-header">
      <div class="app-header__inner">
        <div class="app-header__left">
          <a href="<?= e($backUrl) ?>" class="icon-btn">← กลับ</a>
          <h1 class="app-header__title">ร้านค้าตัวอย่าง | PHP Handler</h1>
        </div>
        <div class="app-header__actions">
          <a href="index.html#/" class="btn btn--sm btn--secondary">หน้าร้านค้า</a>
        </div>
      </div>
    </header>

    <main class="app-main app-main--no-bottom-nav">
      <div class="auth-container stack">
        <div class="bento-tile bento-animate stack">
          <h2 class="page-section-title" style="margin:0;"><?= e($formTitle) ?></h2>

          <?php if ($requestMethod !== 'POST'): ?>
            <div class="alert alert--info">
              <strong>ยังไม่มีข้อมูลฟอร์มถูกส่งเข้ามา (HTTP <?= e($requestMethod) ?>)</strong>
              <span>ไฟล์ <code>form-handler.php</code> นี้รองรับเฉพาะการรับข้อมูลผ่านเมธอด <code>POST</code> จากแบบฟอร์มในหน้า <a href="index.html#/" class="fw-600">index.html</a></span>
            </div>
            <a href="index.html#/" class="btn btn--primary btn--full">ไปที่หน้าหลักเพื่อทดลองกรอกฟอร์ม</a>

          <?php elseif ($errors !== []): ?>
            <div class="alert alert--danger" role="alert">
              <strong>ตรวจสอบข้อมูลฝั่ง Server ไม่ผ่าน (พบ <?= count($errors) ?> รายการ)</strong>
              <ul style="margin:6px 0 0 18px;padding:0;">
                <?php foreach ($errors as $field => $message): ?>
                  <li>
                    <code><?= e($field) ?></code>: <?= e($message) ?>
                  </li>
                <?php endforeach; ?>
              </ul>
            </div>
            <div class="alert alert--demo text-xs">
              <span>ไม่มีการบันทึกข้อมูลใดๆ เนื่องจากข้อมูลไม่ผ่านการตรวจสอบฝั่ง Server (Server-Side Validation)</span>
            </div>
            <a href="<?= e($backUrl) ?>" class="btn btn--primary btn--full">กลับไปแก้ไขข้อมูลในฟอร์ม</a>

          <?php elseif ($isProcessed): ?>
            <div class="alert alert--success" role="status">
              <strong>✓ PHP ได้รับและตรวจสอบข้อมูลฝั่ง Server เรียบร้อยแล้ว</strong>
              <span>ข้อมูลทั้งหมดผ่านเงื่อนไขการตรวจสอบความถูกต้องเบื้องต้นเรียบร้อย</span>
            </div>

            <div class="alert alert--demo">
              <strong>หมายเหตุสำคัญ (ไม่มี Database):</strong>
              <span>ข้อมูลด้านล่างเป็นการแสดงผลข้อมูลที่ส่งมาผ่าน PHP เท่านั้น <strong>ยังไม่ได้ถูกบันทึกลงฐานข้อมูลหรือไฟล์ถาวรจริง</strong></span>
            </div>

            <div class="card card--compact" style="background:var(--color-surface-muted);">
              <?php foreach ($submittedRows as $row): ?>
                <div class="summary-row" style="gap:16px;align-items:flex-start;">
                  <span class="text-secondary" style="flex-shrink:0;"><?= e($row['label']) ?></span>
                  <strong style="text-align:right;word-break:break-word;white-space:pre-line;"><?= e($row['value']) ?></strong>
                </div>
              <?php endforeach; ?>
            </div>

            <div class="stack" style="gap:8px;">
              <a href="<?= e($backUrl) ?>" class="btn btn--primary btn--full">กลับไปยังหน้าเดิม</a>
              <a href="index.html#/" class="btn btn--secondary btn--full">กลับหน้าร้านค้า</a>
            </div>
          <?php endif; ?>
        </div>
      </div>
    </main>
  </div>
</body>
</html>
