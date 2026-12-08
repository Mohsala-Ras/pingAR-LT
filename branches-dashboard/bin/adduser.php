<?php
// إضافة مستخدم:  php bin/adduser.php email "الاسم" ceo|sales|fin|viewer [odoo_uid]
// إيقاف:          php bin/adduser.php email --disable
// كلمة المرور تُطلب على الشاشة (أو RB_PASSWORD)
declare(strict_types=1);
require __DIR__ . '/../app/bootstrap.php';
if (PHP_SAPI !== 'cli') exit;
[$_, $email, $name, $role, $uid] = $argv + [null, null, null, 'viewer', null];
$email = strtolower(trim((string)$email));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) exit("usage: php bin/adduser.php email \"name\" ceo|sales|fin|viewer [odoo_uid]\n");
$users = rb_users();
if ($name === '--disable') { $users[$email]['disabled'] = true; }
else {
    if (!isset(RB_ROLES[$role])) exit("الدور لازم يكون: " . implode('|', array_keys(RB_ROLES)) . "\n");
    if ($role !== 'viewer' && !ctype_digit((string)$uid)) exit("المعتمد يحتاج رقم مستخدمه في أودو (odoo_uid)\n");
    $pw = getenv('RB_PASSWORD');
    if (!$pw) { echo "كلمة المرور (10 أحرف على الأقل): "; system('stty -echo'); $pw = trim((string)fgets(STDIN)); system('stty echo'); echo "\n"; }
    if (strlen($pw) < 10) exit("كلمة المرور قصيرة\n");
    $users[$email] = ['name' => $name ?: $email, 'hash' => password_hash($pw, PASSWORD_DEFAULT), 'role' => $role, 'odoo_uid' => $role === 'viewer' ? null : (int)$uid];
}
$f = rb_data('users.json');
file_put_contents($f, json_encode($users, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
chmod($f, 0640);
echo "تم: $email\n";
