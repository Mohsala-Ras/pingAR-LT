<?php
declare(strict_types=1);
require dirname(__DIR__) . '/app/bootstrap.php';
rb_headers();
rb_session();
$err = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim((string)($_POST['email'] ?? '')));
    $pass = (string)($_POST['password'] ?? '');
    if (!hash_equals(rb_csrf(), (string)($_POST['csrf'] ?? ''))) $err = 'انتهت صلاحية الصفحة، حاول مرة ثانية';
    elseif (rb_throttle()) $err = 'محاولات كثيرة، انتظر 15 دقيقة';
    else {
        $u = rb_users()[$email] ?? null;
        if ($u && empty($u['disabled']) && password_verify($pass, $u['hash'] ?? '')) {
            session_regenerate_id(true);
            $_SESSION = ['email' => $email, 'at' => time()];
            header('Location: ' . rb_base() . '/'); exit;
        }
        rb_throttle(true); usleep(400000);
        $err = 'البريد أو كلمة المرور غير صحيحة';
    }
}
$user = rb_user();
?><!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>لوحة الفروع الجديدة · رسيس</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Noto+Kufi+Arabic:wght@500;600&display=swap">
<link rel="stylesheet" href="https://cdn.salla.sa/themes/custom_fonts/1999947742/Rasees.css">
<link rel="stylesheet" href="<?= h(rb_base()) ?>/assets/app.css?v=1">
</head><body>
<?php if (!$user): ?>
<main class="center"><form class="lbox" method="post" autocomplete="on">
  <img class="logo" src="https://cdn.files.salla.network/theme/1999947742/a3c37e39-a993-4682-8c85-577c9659e348.webp" alt="رسيس">
  <h1>لوحة الفروع الجديدة</h1><p class="sub">المواقع المقترحة والاعتمادات وتشغيل الفروع</p>
  <?php if ($err): ?><div class="err" role="alert"><?= h($err) ?></div><?php endif ?>
  <label for="em">البريد الإلكتروني</label><input id="em" name="email" type="email" required autofocus value="<?= h($_POST['email'] ?? '') ?>">
  <label for="pw">كلمة المرور</label><input id="pw" name="password" type="password" required>
  <input type="hidden" name="csrf" value="<?= h(rb_csrf()) ?>">
  <button class="btn">دخول</button>
</form></main>
<?php else: ?>
<div id="app" data-base="<?= h(rb_base()) ?>" data-csrf="<?= h(rb_csrf()) ?>">


<div class="hband"><div class="wrap">
  <div class="head">
    <div class="brandrow"><img class="logo" src="https://cdn.files.salla.network/theme/1999947742/a3c37e39-a993-4682-8c85-577c9659e348.webp" alt="رسيس"><div>
      <h1>لوحة الفروع الجديدة</h1>
      <div class="sub" id="meta">إدارة المشاريع</div>
    </div></div>
    <div class="filters">
      <select id="fCity" aria-label="المدينة"></select>
      <div class="seg" id="fState"><button data-v="" class="on">كل الفروع</button><button data-v="late">المتأخرة</button><button data-v="ontrack">على الخطة</button></div>
      <button class="clear" id="clr" hidden>مسح الفلتر</button><span class="topact"><button id="refresh" type="button">تحديث</button><a href="<?= h(rb_base()) ?>/logout.php">خروج</a></span>
    </div>
  </div>
</div></div>
<div class="wrap">

  <div class="warnbar" id="warn" hidden></div>
  <div class="insight" id="insight"></div>
  <div class="kpis" id="kpis"></div>
  <div class="card appr" id="apprCard">
    <div class="ch"><h2 id="apprTitle">بانتظار اعتمادك</h2><span class="sub" id="apprWho"></span></div>
    <div class="ac" id="apprList"></div>
    <p class="sub" style="margin:10px 0 0"><b>A ممتاز:</b> حركة عالية، منافسة مقبولة، إيجار مناسب · <b>B جيد:</b> فيه ملاحظة مثل إيجار عالي أو منافسين كثير، يحتاج تفاوض · <b>C ضعيف:</b> موقع احتياطي، يُرفض غالباً.</p>
    
  </div>

  <div class="grid">
    <div class="card c8">
      <div class="ch"><h2>مسار تشغيل الفروع المعتمدة</h2><small>اضغط على فرع لعرض مواعيد خطواته</small></div>
      <div class="axis"><span>الفرع</span><div class="stations" id="axis"></div><span style="text-align:end">التسليم المخطط</span></div>
      <div id="metro"></div>
      <div class="legend"><span><i style="background:var(--good)"></i>منجزة</span><span><i style="background:var(--card);border:3px solid var(--brandIn)"></i>الخطوة الحالية</span><span><i style="background:var(--crit)"></i>متأخرة عن موعدها</span><span><i style="background:var(--idle)"></i>لم تبدأ</span></div>
    </div>
    <div class="card c4">
      <div class="ch"><h2>المواقع المقترحة حسب المرحلة</h2><small>اضغط للتصفية</small></div>
      <div id="funnel"></div>
      <div class="ch" style="margin:18px 0 6px"><h2>متوسط مدة القرار</h2></div>
      <div id="cycle" class="sub" style="font-size:14px"></div>
    </div>

    <div class="card c7">
      <div class="ch"><h2>التأخير بالأيام في كل خطوة</h2><small>مقابل المدة المخططة</small></div>
      <div class="hm" id="hm"></div>
      <div class="scale"><span style="background:var(--h0)"></span>في الموعد<span style="background:var(--h1)"></span>1<span style="background:var(--h2)"></span>2<span style="background:var(--h3)"></span>3<span style="background:var(--h4)"></span>4+ أيام</div>
    </div>
    <div class="card c5">
      <div class="ch"><h2>الإجراءات المطلوبة</h2><small>مرتبة حسب الأولوية</small></div>
      <ul class="acts" id="acts"></ul>
    </div>

    <div class="card c12">
      <div class="ch"><h2 id="tblTitle">المواقع المقترحة</h2><small>الإيجار بالريال سنوياً · اضغط عنوان العمود للترتيب</small></div>
      <div class="scroll"><table class="stack"><thead><tr id="th"></tr></thead><tbody id="tb"></tbody><tfoot id="tf"></tfoot></table></div>
    </div>
  </div>
  <p class="foot" id="foot"></p>
</div>

</div>
<script src="<?= h(rb_base()) ?>/assets/app.js?v=1"></script>
<?php endif ?>
</body></html>
