<?php
declare(strict_types=1);
require dirname(__DIR__) . '/app/bootstrap.php';
require dirname(__DIR__) . '/app/odoo.php';
rb_headers();
$u = rb_user();
if (!$u) rb_json(['ok' => false, 'error' => 'login'], 401);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in = json_decode((string)file_get_contents('php://input'), true) ?: [];
    if (!hash_equals(rb_csrf(), (string)($_SERVER['HTTP_X_CSRF'] ?? ''))) rb_json(['ok' => false, 'error' => 'انتهت الجلسة، حدّث الصفحة'], 400);
    $role = (string)($u['role'] ?? 'viewer');
    if (!isset(RB_APPROVAL_FIELDS[$role]) || empty($u['odoo_uid'])) rb_json(['ok' => false, 'error' => 'حسابك للمشاهدة فقط'], 403);
    try {
        rb_approve((int)($in['id'] ?? 0), $role, (string)($in['decision'] ?? ''), (string)($in['reason'] ?? ''), (int)$u['odoo_uid']);
        rb_log("{$u['email']} {$role} task=" . (int)($in['id'] ?? 0) . ' ' . ($in['decision'] ?? ''));
        rb_json(['ok' => true, 'data' => rb_fetch(true)]);
    } catch (Throwable $e) {
        rb_log("FAIL {$u['email']} {$role} task=" . (int)($in['id'] ?? 0) . ' ' . $e->getMessage());
        rb_json(['ok' => false, 'error' => $e->getMessage()], 422);
    }
}
$d = rb_fetch(!empty($_GET['refresh']));
$d['me'] = ['name' => $u['name'] ?? $u['email'], 'role' => $u['role'] ?? 'viewer'];
rb_json($d);
