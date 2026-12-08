<?php
// الاتصال بأودو الكوميونتي (rasees.info): قراءة المشروعين + كتابة خانات الاعتماد فقط
declare(strict_types=1);

const RB_PROJECT = 22;          // «الفروع المقترحة»
const RB_TEMPLATE = 23;         // «قالب: تشغيل فرع جديد»
const RB_APPROVAL_FIELDS = ['ceo' => 'x_br_appr_ceo', 'sales' => 'x_br_appr_sales', 'fin' => 'x_br_appr_fin'];

function rb_rpc(string $service, string $method, array $args) {
    $url = rtrim((string)rb_env('ODOO_URL', 'https://rasees.info'), '/') . '/jsonrpc';
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 25,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode(['jsonrpc' => '2.0', 'method' => 'call', 'id' => 1,
            'params' => ['service' => $service, 'method' => $method, 'args' => $args]]),
    ]);
    $ca = rb_env('CURL_CA'); if ($ca) curl_setopt($ch, CURLOPT_CAINFO, $ca);
    $raw = curl_exec($ch);
    if ($raw === false) throw new RuntimeException('تعذر الاتصال بأودو: ' . curl_error($ch));
    $j = json_decode((string)$raw, true);
    if (!is_array($j)) throw new RuntimeException('رد غير مفهوم من أودو');
    if (isset($j['error'])) {
        $m = $j['error']['data']['message'] ?? $j['error']['message'] ?? 'خطأ';
        throw new RuntimeException((string)$m);
    }
    return $j['result'];
}

function rb_uid(): int {
    static $uid = null;
    if ($uid === null) {
        $uid = (int)rb_rpc('common', 'login', [rb_env('ODOO_DB', 'Live'), rb_env('ODOO_LOGIN'), rb_env('ODOO_API_KEY')]);
        if (!$uid) throw new RuntimeException('فشل الدخول على أودو: راجع ODOO_LOGIN و ODOO_API_KEY');
    }
    return $uid;
}

function rb_x(string $model, string $method, array $args, array $kw = []) {
    return rb_rpc('object', 'execute_kw', [rb_env('ODOO_DB', 'Live'), rb_uid(), rb_env('ODOO_API_KEY'), $model, $method, $args, (object)$kw]);
}

const RB_PROP_FIELDS = ['name', 'stage_id', 'create_date', 'date_last_stage_update', 'x_br_city', 'x_br_site', 'x_br_area',
    'x_br_class', 'x_br_phase', 'x_br_comp_count', 'x_br_competitors', 'x_br_grace', 'x_br_map_url',
    'x_br_rent_requested', 'x_br_rent_per_m2', 'x_br_vat', 'x_br_rent_target', 'x_br_rent_final', 'x_br_score',
    'x_br_reason', 'x_br_appr_ceo', 'x_br_appr_sales', 'x_br_appr_fin', 'x_br_appr_date'];

// كل البيانات، مخزنة 60 ثانية عشان ما نثقل على أودو
function rb_fetch(bool $force = false): array {
    $cache = rb_data('cache.json');
    if (!$force && is_readable($cache) && time() - filemtime($cache) < (int)rb_env('CACHE_SECONDS', '60')) {
        return json_decode((string)file_get_contents($cache), true);
    }
    try {
        $props = rb_x('project.task', 'search_read', [[['project_id', '=', RB_PROJECT]]], ['fields' => RB_PROP_FIELDS, 'order' => 'create_date desc']);
        $ids = array_column($props, 'id');
        $imgs = $ids ? rb_x('ir.attachment', 'search_read', [[['res_model', '=', 'project.task'], ['res_id', 'in', $ids], ['mimetype', 'like', 'image/']]], ['fields' => ['id', 'res_id'], 'order' => 'id']) : [];
        $vids = $ids ? rb_x('ir.attachment', 'search_read', [[['res_model', '=', 'project.task'], ['res_id', 'in', $ids], ['mimetype', 'like', 'video/']]], ['fields' => ['id', 'res_id'], 'order' => 'id']) : [];
        $img = []; foreach ($imgs as $a) { $img[$a['res_id']] ??= $a['id']; }
        $vid = []; foreach ($vids as $a) { $vid[$a['res_id']] = true; }
        $out = [];
        foreach ($props as $p) {
            $out[] = [
                'id' => $p['id'], 'name' => $p['name'], 'stage' => $p['stage_id'][1] ?? '', 'stage_id' => $p['stage_id'][0] ?? 0,
                'created' => substr((string)$p['create_date'], 0, 10), 'stage_since' => substr((string)$p['date_last_stage_update'], 0, 10),
                'city' => $p['x_br_city'] ?: '', 'site' => $p['x_br_site'] ?: '', 'area' => $p['x_br_area'] ?: null,
                'cls' => $p['x_br_class'] ?: '', 'phase' => $p['x_br_phase'] ?: null,
                'comp' => $p['x_br_comp_count'] === false ? null : $p['x_br_comp_count'], 'competitors' => $p['x_br_competitors'] ?: '',
                'grace' => $p['x_br_grace'] ?: '', 'map' => $p['x_br_map_url'] ?: '',
                'rent' => $p['x_br_rent_requested'] ?: null, 'rent_m2' => $p['x_br_rent_per_m2'] ?: null, 'vat' => $p['x_br_vat'] ?: '',
                'target' => $p['x_br_rent_target'] ?: null, 'final' => $p['x_br_rent_final'] ?: null, 'score' => $p['x_br_score'] ?: null,
                'reason' => $p['x_br_reason'] ?: '',
                'ap' => ['ceo' => $p['x_br_appr_ceo'] ?: '', 'sales' => $p['x_br_appr_sales'] ?: '', 'fin' => $p['x_br_appr_fin'] ?: ''],
                'img' => $img[$p['id']] ?? null, 'video' => !empty($vid[$p['id']]),
            ];
        }
        // الفروع تحت التشغيل: مهام الخطوات في المشاريع المنشأة من القالب
        $steps = rb_x('project.task', 'search_read', [[['x_br_step', '=', true], ['project_id', '!=', RB_TEMPLATE], ['project_id.is_template', '=', false]]],
            ['fields' => ['project_id', 'name', 'sequence', 'date_deadline', 'x_br_done_date', 'x_br_planned_days', 'stage_id', 'date_last_stage_update', 'description'], 'order' => 'project_id, sequence, id']);
        $br = [];
        foreach ($steps as $s) {
            $pid = $s['project_id'][0];
            $br[$pid] ??= ['id' => $pid, 'name' => $s['project_id'][1], 'steps' => []];
            $doneStage = in_array($s['stage_id'][1] ?? '', ['منجزة', 'Done', 'Completed'], true);
            $done = $s['x_br_done_date'] ?: ($doneStage ? substr((string)$s['date_last_stage_update'], 0, 10) : null);
            preg_match('/المسؤول:\s*([^·<]+)/u', strip_tags((string)$s['description']), $m);
            $br[$pid]['steps'][] = ['name' => preg_replace('/^\d+\.\s*/u', '', $s['name']), 'days' => $s['x_br_planned_days'] ?: null,
                'due' => $s['date_deadline'] ? substr((string)$s['date_deadline'], 0, 10) : null, 'done' => $done, 'owner' => trim($m[1] ?? '')];
        }
        $data = ['ok' => true, 'at' => date('c'), 'proposals' => $out, 'branches' => array_values($br)];
        file_put_contents($cache, json_encode($data, JSON_UNESCAPED_UNICODE), LOCK_EX);
        return $data;
    } catch (Throwable $e) {
        if (is_readable($cache)) {
            $d = json_decode((string)file_get_contents($cache), true);
            $d['ok'] = false; $d['error'] = $e->getMessage();
            return $d;
        }
        return ['ok' => false, 'error' => $e->getMessage(), 'proposals' => [], 'branches' => [], 'at' => null];
    }
}

// كتابة قرار معتمد واحد على خانته فقط. قواعد أودو تتحقق إنه المعتمد الصحيح وتسجل الاسم
function rb_approve(int $taskId, string $role, string $decision, string $reason, int $actorUid): void {
    if (!isset(RB_APPROVAL_FIELDS[$role])) throw new InvalidArgumentException('دور غير معروف');
    if (!in_array($decision, ['approved', 'rejected'], true)) throw new InvalidArgumentException('قرار غير معروف');
    $t = rb_x('project.task', 'search_read', [[['id', '=', $taskId], ['project_id', '=', RB_PROJECT]]], ['fields' => ['id', 'x_br_reason']]);
    if (!$t) throw new RuntimeException('الموقع غير موجود');
    $vals = [RB_APPROVAL_FIELDS[$role] => $decision];
    if ($decision === 'rejected') {
        $reason = trim($reason);
        if ($reason === '') throw new InvalidArgumentException('سبب الرفض إلزامي');
        $old = trim((string)($t[0]['x_br_reason'] ?: ''));
        $vals['x_br_reason'] = ($old !== '' ? $old . "\n" : '') . RB_ROLES[$role] . ' (رفض): ' . mb_substr($reason, 0, 500);
    }
    rb_x('project.task', 'write', [[$taskId], $vals], ['context' => ['rasees_actor_uid' => $actorUid]]);
    @unlink(rb_data('cache.json'));
}
