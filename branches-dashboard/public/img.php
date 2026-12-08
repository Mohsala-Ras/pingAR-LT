<?php
// صورة الموقع من أودو (مرفقات مشروع الفروع المقترحة فقط)، مخزنة على السيرفر
declare(strict_types=1);
require dirname(__DIR__) . '/app/bootstrap.php';
require dirname(__DIR__) . '/app/odoo.php';
if (!rb_user()) { http_response_code(401); exit; }
$id = (int)($_GET['id'] ?? 0);
$dir = rb_data('img'); if (!is_dir($dir)) @mkdir($dir, 0770, true);
$f = "$dir/$id.bin";
if (!is_readable($f)) {
    try {
        $tasks = rb_x('project.task', 'search', [[['project_id', '=', RB_PROJECT]]]);
        $a = rb_x('ir.attachment', 'search_read', [[['id', '=', $id], ['res_model', '=', 'project.task'], ['res_id', 'in', $tasks], ['mimetype', 'like', 'image/']]], ['fields' => ['datas', 'mimetype']]);
        if (!$a) { http_response_code(404); exit; }
        file_put_contents($f, $a[0]['mimetype'] . "\n" . base64_decode($a[0]['datas']));
    } catch (Throwable $e) { http_response_code(502); exit; }
}
[$mime, $bin] = explode("\n", (string)file_get_contents($f), 2);
header('Content-Type: ' . (preg_match('#^image/[a-z0-9.+-]+$#', $mime) ? $mime : 'application/octet-stream'));
header('Cache-Control: private, max-age=86400');
header('X-Content-Type-Options: nosniff');
echo $bin;
