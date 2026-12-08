<?php
// لوحة الفروع الجديدة: الإعدادات، الجلسة، المستخدمين، الحماية
declare(strict_types=1);

const RB_ROLES = ['ceo' => 'الرئيس التنفيذي', 'sales' => 'المبيعات', 'fin' => 'المالية', 'viewer' => 'مشاهدة فقط'];

function rb_env(string $k, ?string $def = null): ?string {
    static $vars = null;
    if ($vars === null) {
        $vars = [];
        $f = getenv('RB_ENV') ?: '/etc/rasees-branches.env';
        if (is_readable($f)) {
            foreach (file($f, FILE_IGNORE_NEW_LINES) as $line) {
                $line = trim($line);
                if ($line === '' || $line[0] === '#' || !str_contains($line, '=')) continue;
                [$a, $b] = explode('=', $line, 2);
                $vars[trim($a)] = trim(trim($b), "\"'");
            }
        }
    }
    return $vars[$k] ?? (getenv($k) ?: $def);
}

function rb_data(string $rel = ''): string {
    $base = rtrim((string)rb_env('RB_DATA', '/var/lib/rasees-branches'), '/');
    if (!is_dir($base)) @mkdir($base, 0770, true);
    return $rel === '' ? $base : $base . '/' . ltrim($rel, '/');
}

function rb_base(): string { return rtrim((string)rb_env('RB_BASE', '/branches'), '/'); }

function rb_users(): array {
    $f = rb_data('users.json');
    return is_readable($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
}

function rb_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (($_SERVER['HTTPS'] ?? '') === 'on') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('rbranches');
    session_set_cookie_params(['lifetime' => 0, 'path' => rb_base() . '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', '43200');
    session_start();
    if (isset($_SESSION['at']) && time() - $_SESSION['at'] > 43200) { $_SESSION = []; session_regenerate_id(true); }
}

function rb_user(): ?array {
    rb_session();
    $email = $_SESSION['email'] ?? null;
    if (!$email) return null;
    $u = rb_users()[$email] ?? null;
    if (!$u || !empty($u['disabled'])) return null;
    return $u + ['email' => $email];
}

function rb_csrf(): string {
    rb_session();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
    return $_SESSION['csrf'];
}

function h(?string $s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

function rb_headers(): void {
    header("Content-Security-Policy: default-src 'self'; img-src 'self' data: https://cdn.files.salla.network; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.salla.sa; font-src 'self' https://fonts.gstatic.com https://cdn.salla.sa; script-src 'self'; connect-src 'self'; frame-ancestors 'none'");
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
}

function rb_throttle(bool $fail = false): bool {
    $dir = rb_data('throttle');
    if (!is_dir($dir)) @mkdir($dir, 0770, true);
    $f = $dir . '/' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'x');
    $hits = is_readable($f) ? array_filter(array_map('intval', file($f, FILE_IGNORE_NEW_LINES)), fn($t) => $t > time() - 900) : [];
    if ($fail) { $hits[] = time(); file_put_contents($f, implode("\n", $hits)); }
    return count($hits) >= 5;
}

function rb_json($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function rb_log(string $line): void {
    @file_put_contents(rb_data('approvals.log'), date('c') . ' ' . $line . "\n", FILE_APPEND | LOCK_EX);
}
