<?php
// Beyond the Ayah admin API. Secrets live in config.php (written at deploy time from GitHub secrets).
session_start();
@set_time_limit(600);
header('Content-Type: application/json');
header('Cache-Control: no-store');
$C = @include __DIR__ . '/config.php';
if (!is_array($C)) $C = [];
function out($d, $code = 200) { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function fail($m, $code = 400) { out(['error' => $m], $code); }
function cfg($k) { global $C; return $C[$k] ?? ''; }
function need($k, $label) { if (!cfg($k)) fail("$label isn't connected yet (missing $k secret)."); }

$in = json_decode(file_get_contents('php://input'), true) ?: [];
$action = $in['action'] ?? ($_GET['action'] ?? '');

// ---------- auth ----------
if ($action === 'login') {
  if (!cfg('ADMIN_PASSWORD')) fail('ADMIN_PASSWORD secret is not set yet.');
  usleep(400000);
  // Lockout: 5 wrong tries from one address -> locked 15 min; 20 wrong tries overall in an hour -> everyone locked 15 min.
  $lf = sys_get_temp_dir() . '/bta-admin-lock-' . md5(__DIR__) . '.json';
  $L = @json_decode(@file_get_contents($lf), true) ?: [];
  $now = time(); $ip = $_SERVER['REMOTE_ADDR'] ?? '?';
  foreach ($L as $k => $v) if ($now - ($v['t'] ?? 0) > 3600) unset($L[$k]);
  $lockedUntil = max($L[$ip]['until'] ?? 0, $L['*']['until'] ?? 0);
  if ($lockedUntil > $now) fail('Too many wrong tries. Try again in ' . ceil(($lockedUntil - $now) / 60) . ' min.', 429);
  if (!hash_equals(cfg('ADMIN_PASSWORD'), (string)($in['password'] ?? ''))) {
    foreach ([$ip => 5, '*' => 20] as $k => $max) {
      $L[$k]['n'] = ($L[$k]['n'] ?? 0) + 1; $L[$k]['t'] = $now;
      if ($L[$k]['n'] >= $max) { $L[$k]['until'] = $now + 900; $L[$k]['n'] = 0; }
    }
    @file_put_contents($lf, json_encode($L), LOCK_EX);
    $left = 5 - ($L[$ip]['n'] ?? 0);
    fail(($L[$ip]['until'] ?? 0) > $now ? 'Too many wrong tries. Locked for 15 min.' : "Wrong password. $left tries left.", 401);
  }
  unset($L[$ip]); @file_put_contents($lf, json_encode($L), LOCK_EX);
  session_regenerate_id(true); $_SESSION['ok'] = 1; out(['ok' => true]);
}
if ($action === 'logout') { $_SESSION = []; session_destroy(); out(['ok' => true]); }
if (empty($_SESSION['ok'])) fail('Please sign in.', 401);

// ---------- http helper ----------
function http($method, $url, $headers = [], $body = null, $timeout = 60) {
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => $timeout,
    CURLOPT_HTTPHEADER => $headers, CURLOPT_USERAGENT => 'bta-admin', CURLOPT_FOLLOWLOCATION => true]);
  if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
  $res = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); $err = curl_error($ch); curl_close($ch);
  if ($res === false) fail("Network error: $err", 502);
  return [$code, $res];
}
function gh($method, $path, $body = null) {
  need('GH_ADMIN_TOKEN', 'GitHub');
  [$code, $res] = http($method, 'https://api.github.com/repos/' . cfg('REPO') . $path,
    ['Authorization: Bearer ' . cfg('GH_ADMIN_TOKEN'), 'Accept: application/vnd.github+json', 'Content-Type: application/json'],
    $body === null ? null : json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
  if ($code >= 300) fail("GitHub said $code: " . substr($res, 0, 300), 502);
  return json_decode($res, true);
}
function gh_file($path) { $f = gh('GET', '/contents/' . $path . '?ref=main'); return [base64_decode($f['content']), $f['sha']]; }
function gh_put($path, $bytes, $msg, $sha = null) {
  $b = ['message' => $msg . "\n\nFrom the Beyond the Ayah admin dashboard", 'content' => base64_encode($bytes), 'branch' => 'main'];
  if ($sha) $b['sha'] = $sha;
  return gh('PUT', '/contents/' . $path, $b);
}
function dispatch($wf, $inputs = []) { gh('POST', "/actions/workflows/$wf/dispatches", ['ref' => 'main', 'inputs' => (object)$inputs]); }
function content_path($surah) {
  foreach (gh('GET', '/contents/content?ref=main') as $f) if (strpos($f['name'], sprintf('%03d-', $surah)) === 0) return $f['path'];
  return null;
}
function enc($data) { return json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n"; }

switch ($action) {

case 'status':
  out(['connected' => array_map(fn($k) => (bool)cfg($k), ['github' => 'GH_ADMIN_TOKEN', 'gemini' => 'GEMINI_API_KEY',
    'openai' => 'OPENAI_API_KEY', 'supabase' => 'SUPABASE_SERVICE_KEY', 'cloudflare' => 'CF_API_TOKEN']), 'media' => cfg('MEDIA')]);

case 'lessons': {
  [$cat] = gh_file('app/src/catalog.json'); $cat = json_decode($cat, true);
  $live = [];
  foreach ($cat['surahs'] ?? [] as $s) foreach ($s['lessons'] ?? [] as $l) $live[$s['surah'] . '/' . $l['id']] = !empty($l['hasAudio']);
  [$pc, $pr] = http('GET', cfg('MEDIA') . '/status/progress.json?t=' . time());
  $prog = $pc < 300 ? (json_decode($pr, true) ?: []) : [];
  $items = $prog['items'] ?? [];
  $surahs = [];
  foreach (gh('GET', '/contents/content?ref=main') as $f) {
    if (!preg_match('/^\d{3}-.*\.json$/', $f['name'])) continue;
    [$raw] = gh_file($f['path']); $c = json_decode($raw, true);
    $ls = [];
    foreach ($c['lessons'] ?? [] as $l) {
      $has = !empty($live[$c['surah'] . '/' . $l['id']]);
      $ls[] = ['id' => $l['id'], 'title' => $l['title'], 'ayahs' => $l['ayahs'], 'words' => str_word_count($l['script'] ?? ''),
        'art' => in_array($l['id'], $c['art']['lessons'] ?? []), 'live' => $has,
        'progress' => $items[sprintf('%03d', $c['surah']) . '/tafsir/' . $l['id'] . '.mp3'] ?? null];
    }
    $surahs[] = ['surah' => $c['surah'], 'name' => $c['name'] ?? '', 'arabic' => $c['arabicName'] ?? '', 'english' => $c['meaning'] ?? '', 'cover' => !empty($c['art']['cover']), 'lessons' => $ls];
  }
  $seerah = [];
  foreach ($cat['seerah'] ?? [] as $se) foreach ($se['episodes'] as $e)
    if (empty($e['hasAudio']) || !empty($e['revoicing'])) $seerah[] = ['season' => $se['season'], 'id' => $e['id'], 'title' => $e['title'] . (!empty($e['revoicing']) ? ' (re-voicing)' : ''), 'label' => $e['label'],
      'progress' => $items["seerah/s{$se['season']}/{$e['id']}.mp3"] ?? null];
  out(['surahs' => $surahs, 'seerah' => $seerah, 'progressUpdated' => $prog['updated'] ?? null, 'quota' => !empty($prog['quota']), 'issues' => $prog['issues'] ?? [], 'lastVoiced' => $prog['lastVoiced'] ?? null]);
}

case 'runs': {
  $r = gh('GET', '/actions/runs?per_page=12');
  out(['runs' => array_map(fn($x) => ['name' => $x['name'], 'status' => $x['status'], 'conclusion' => $x['conclusion'],
    'created' => $x['created_at'], 'url' => $x['html_url'], 'event' => $x['event']], $r['workflow_runs'])]);
}

case 'run_daily': dispatch('daily.yml'); out(['ok' => true]);

case 'art_status': {
  // Each painting run leaves a small report on R2; show the ones that could not finish.
  [, $raw] = http('GET', cfg('MEDIA') . '/catalog.json?t=' . time()); $cat = json_decode($raw, true) ?: [];
  $bad = [];
  foreach ($cat['seerah'] ?? [] as $se) foreach ($se['episodes'] as $e) {
    if (empty($e['hasAudio'])) continue;
    [$c, $r] = http('GET', cfg('MEDIA') . "/status/art-s{$se['season']}e{$e['id']}.json?t=" . time());
    $st = $c === 200 ? json_decode($r, true) : null;
    if ($st && !empty($st['missing'])) $bad[] = $st;
  }
  out(['problems' => $bad]);
}

case 'art_retry': {
  foreach (($in['eps'] ?? []) as $x) dispatch('seerah-art.yml', ['season' => (string)(int)$x['season'], 'episode' => sprintf('%02d', (int)$x['episode']), 'only' => '', 'redo' => '']);
  out(['ok' => true]);
}

case 'draft': {
  need('GEMINI_API_KEY', 'Gemini');
  $surah = (int)($in['surah'] ?? 0); $pdf = $in['pdf'] ?? '';
  if (!$surah || !$pdf) fail('Choose a surah and a PDF.');
  $path = content_path($surah); $existing = null; $example = '';
  if ($path) { [$raw] = gh_file($path); $existing = json_decode($raw, true); }
  if (!$existing) { [$raw] = gh_file('content/002-al-baqarah.json'); $ref = json_decode($raw, true); } else $ref = $existing;
  $last = end($ref['lessons']); $example = mb_substr($last['script'], 0, 2500);
  $next = $existing ? sprintf('%02d', count($existing['lessons']) + (isset($existing['lessons'][0]) && $existing['lessons'][0]['id'] === '00' ? 0 : 1)) : '01';
  $prompt = "You turn a written Quran tafsir lesson (the attached PDF, Surah number $surah) into a SPOKEN audio script for the app 'Beyond the Ayah'.\n"
    . "Rules: plain spoken English, no markdown, no bullet symbols, no headings marks, no emojis. Stay faithful to the PDF: keep every point, ayah, hadith and dua, in the same order; do not add opinions or new rulings. "
    . "Write 'peace be upon him' after the Prophet's name. Say ayah numbers in words. For each ayah: say 'Ayah <number>.' then the transliteration, then the translation, then the explanation. "
    . "Arabic-script text must be given in transliteration only. End with the closing dua as in the PDF.\n"
    . "Match the tone and structure of this example from a previous lesson:\n<<<\n$example\n>>>\n"
    . "Return JSON: {\"title\": lesson title, \"ayahs\": [{\"n\": ayah number, \"translit\": transliteration, \"translation\": English translation}], \"script\": the full spoken script}.";
  $body = ['contents' => [['parts' => [['inline_data' => ['mime_type' => 'application/pdf', 'data' => $pdf]], ['text' => $prompt]]]],
    'generationConfig' => ['responseMimeType' => 'application/json', 'temperature' => 0.4]];
  $lastErr = '';
  foreach (['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'] as $model) {
    [$code, $res] = http('POST', "https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent", ['Content-Type: application/json', 'x-goog-api-key: ' . cfg('GEMINI_API_KEY')], json_encode($body), 240);
    if ($code < 300) {
      $j = json_decode($res, true); $txt = $j['candidates'][0]['content']['parts'][0]['text'] ?? '';
      $d = json_decode($txt, true);
      if (is_array($d) && !empty($d['script'])) { $d['id'] = $next; $d['label'] = 'Lesson ' . ltrim($next, '0'); $d['model'] = $model; out($d); }
      $lastErr = 'Gemini returned an unreadable draft.';
    } else $lastErr = "Gemini ($model) said $code: " . substr($res, 0, 200);
  }
  fail($lastErr, 502);
}

case 'approve': {
  $surah = (int)$in['surah']; $l = $in['lesson'] ?? null;
  if (!$surah || !$l || empty($l['script']) || empty($l['title'])) fail('Missing lesson details.');
  $path = content_path($surah);
  if (!$path) fail('This surah has no content file yet — ask Claude to set the surah up first.');
  [$raw, $sha] = gh_file($path); $c = json_decode($raw, true);
  $nums = array_map('intval', array_column($l['ayahs'], 'n'));
  $have = array_column($c['ayahs'], null, 'n');
  foreach ($l['ayahs'] as $a) { $n = (int)$a['n']; if (!isset($have[$n])) $c['ayahs'][] = ['n' => $n, 'translit' => $a['translit'], 'translation' => $a['translation']]; }
  usort($c['ayahs'], fn($a, $b) => $a['n'] <=> $b['n']);
  $c['lessons'] = array_values(array_filter($c['lessons'], fn($x) => $x['id'] !== $l['id']));
  $c['lessons'][] = ['id' => $l['id'], 'label' => $l['label'], 'title' => $l['title'], 'ayahs' => $nums, 'script' => $l['script']];
  gh_put($path, enc($c), "Surah $surah {$l['label']}: {$l['title']}", $sha);
  sleep(2);
  dispatch('audio.yml', ['surah' => sprintf('%03d', $surah), 'lessons' => 'none', 'recitation' => min($nums) . '-' . max($nums)]);
  out(['ok' => true]);
}

case 'art_generate': {
  need('OPENAI_API_KEY', 'OpenAI');
  $p = trim($in['prompt'] ?? ''); if (!$p) fail('Write a prompt first.');
  $full = $p . "\nSame painterly style, warm golden light, soft colours and calm reflective Islamic mood as the reference image. Square. "
    . (empty($in['text']) ? 'No text, no letters, no faces in detail, no depiction of prophets.' : 'Only this text: ' . $in['text'] . '. No faces in detail.');
  [$rc, $ref] = http('GET', cfg('MEDIA') . '/art/' . ($in['ref'] ?? '002-lesson-03.jpg'));
  $tmp = tempnam(sys_get_temp_dir(), 'ref') . '.jpg'; file_put_contents($tmp, $ref);
  $useRef = $rc < 300; $lastErr = '';
  foreach (['gpt-image-2.5-sunburst', 'gpt-image-2.5-flare', 'gpt-image-2', 'gpt-image-1.5', 'chatgpt-image-latest'] as $model) {
    $post = ['model' => $model, 'prompt' => $full, 'size' => '1024x1024', 'quality' => 'medium', 'n' => 1];
    if ($useRef) $post['image[]'] = new CURLFile($tmp, 'image/jpeg', 'ref.jpg');
    [$code, $res] = http('POST', 'https://api.openai.com/v1/images/' . ($useRef ? 'edits' : 'generations'), ['Authorization: Bearer ' . cfg('OPENAI_API_KEY')], $useRef ? $post : json_encode($post), 240);
    if ($code < 300) break;
    $lastErr = 'OpenAI said ' . $code . ': ' . substr($res, 0, 300);
    if (!preg_match('/model|does not exist|not supported|invalid_value/i', $res)) break; // a real error, not a model-name problem
  }
  @unlink($tmp);
  if ($code >= 300) fail($lastErr, 502);
  $j = json_decode($res, true); out(['b64' => $j['data'][0]['b64_json'] ?? '']);
}

case 'seerah': {
  [$cat] = gh_file('app/src/catalog.json'); $cat = json_decode($cat, true); $live = [];
  $redo = [];
  foreach ($cat['seerah'] ?? [] as $se) foreach ($se['episodes'] as $e) { $live[$se['season'] . '/' . $e['id']] = !empty($e['hasAudio']); $redo[$se['season'] . '/' . $e['id']] = !empty($e['revoicing']); }
  $out = [];
  foreach (gh('GET', '/contents/content/seerah?ref=main') as $f) {
    if (!preg_match('/^s\d+\.json$/', $f['name'])) continue;
    [$raw] = gh_file($f['path']); $c = json_decode($raw, true);
    foreach ($c['episodes'] as &$e) { $e['words'] = str_word_count($e['script'] ?? ''); unset($e['script']); $e['live'] = $live[$c['season'] . '/' . $e['id']] ?? false; $e['revoicing'] = $redo[$c['season'] . '/' . $e['id']] ?? false; }
    $out[] = $c;
  }
  out(['seasons' => $out]);
}

case 'seerah_cover': {
  $bytes = base64_decode($in['b64'] ?? ''); if (!$bytes) fail('Nothing to save.');
  $name = 'seerah-cover.jpg'; $old = null;
  [$code, $res] = http('GET', 'https://api.github.com/repos/' . cfg('REPO') . '/contents/art-upload/' . $name . '?ref=main', ['Authorization: Bearer ' . cfg('GH_ADMIN_TOKEN'), 'Accept: application/vnd.github+json']);
  if ($code === 200) $old = json_decode($res, true)['sha'];
  gh_put('art-upload/' . $name, $bytes, 'Seerah cover', $old);
  out(['ok' => true, 'name' => $name]);
}
case 'seerah_slide': {
  $season = (int)$in['season']; $ep = preg_replace('/\D/', '', $in['ep'] ?? ''); $n = (int)$in['n'];
  $bytes = base64_decode($in['b64'] ?? ''); if (!$bytes || !$season || !$ep || !$n) fail('Nothing to save.');
  if (function_exists('imagecreatefromstring') && ($im = @imagecreatefromstring($bytes))) {
    $w = imagesx($im); $h = imagesy($im); $sc = min(1, 1400 / max($w, $h));
    $o = imagecreatetruecolor((int)($w * $sc), (int)($h * $sc)); imagecopyresampled($o, $im, 0, 0, 0, 0, (int)($w * $sc), (int)($h * $sc), $w, $h);
    ob_start(); imagejpeg($o, null, 84); $bytes = ob_get_clean();
  }
  $name = "seerah-s{$season}e{$ep}-{$n}.jpg"; $old = null;
  [$code, $res] = http('GET', 'https://api.github.com/repos/' . cfg('REPO') . '/contents/art-upload/' . $name . '?ref=main', ['Authorization: Bearer ' . cfg('GH_ADMIN_TOKEN'), 'Accept: application/vnd.github+json']);
  if ($code === 200) $old = json_decode($res, true)['sha'];
  gh_put('art-upload/' . $name, $bytes, "Seerah slide $name", $old);
  out(['ok' => true, 'name' => $name]);
}

case 'art_save': {
  $surah = (int)$in['surah']; $kind = $in['kind'] ?? 'lesson'; $id = preg_replace('/\D/', '', $in['id'] ?? '');
  $bytes = base64_decode($in['b64'] ?? ''); if (!$bytes || !$surah) fail('Nothing to save.');
  if (function_exists('imagecreatefromstring') && ($im = @imagecreatefromstring($bytes))) {
    $w = imagesx($im); $h = imagesy($im); $s = min(1, 800 / max($w, $h));
    $o = imagecreatetruecolor((int)($w * $s), (int)($h * $s)); imagecopyresampled($o, $im, 0, 0, 0, 0, (int)($w * $s), (int)($h * $s), $w, $h);
    ob_start(); imagejpeg($o, null, 80); $bytes = ob_get_clean();
  }
  $name = sprintf('%03d', $surah) . ($kind === 'cover' ? '' : '-lesson-' . sprintf('%02d', (int)$id)) . '.jpg';
  $old = null;
  [$code, $res] = http('GET', 'https://api.github.com/repos/' . cfg('REPO') . '/contents/art-upload/' . $name . '?ref=main', ['Authorization: Bearer ' . cfg('GH_ADMIN_TOKEN'), 'Accept: application/vnd.github+json']);
  if ($code === 200) $old = json_decode($res, true)['sha'];
  gh_put('art-upload/' . $name, $bytes, "Artwork $name", $old);
  $path = content_path($surah);
  if ($path) {
    [$raw, $sha] = gh_file($path); $c = json_decode($raw, true); $c['art'] = $c['art'] ?? ['cover' => false, 'ayahs' => 0, 'lessons' => []];
    if ($kind === 'cover') $c['art']['cover'] = true; elseif (!in_array(sprintf('%02d', (int)$id), $c['art']['lessons'])) $c['art']['lessons'][] = sprintf('%02d', (int)$id);
    gh_put($path, enc($c), "Use artwork $name", $sha);
  }
  out(['ok' => true, 'name' => $name]);
}

case 'users': {
  need('SUPABASE_SERVICE_KEY', 'Supabase');
  $k = cfg('SUPABASE_SERVICE_KEY'); $h = ['apikey: ' . $k]; if (strpos($k, 'eyJ') === 0) $h[] = 'Authorization: Bearer ' . $k;
  $all = [];
  for ($p = 1; $p <= 20; $p++) {
    [$code, $res] = http('GET', cfg('SUPABASE_URL') . "/auth/v1/admin/users?page=$p&per_page=500", $h);
    if ($code >= 300) fail("Supabase said $code: " . substr($res, 0, 200), 502);
    $u = json_decode($res, true)['users'] ?? [];
    foreach ($u as $x) $all[] = ['name' => $x['user_metadata']['full_name'] ?? '', 'email' => $x['email'] ?? '', 'joined' => $x['created_at'] ?? null,
      'last' => $x['last_sign_in_at'] ?? null, 'confirmed' => !empty($x['email_confirmed_at']), 'consent' => !empty($x['user_metadata']['marketing_consent'])];
    if (count($u) < 500) break;
  }
  out(['users' => $all]);
}

case 'plays': {
  need('SUPABASE_SERVICE_KEY', 'Supabase');
  $k = cfg('SUPABASE_SERVICE_KEY'); $h = ['apikey: ' . $k]; if (strpos($k, 'eyJ') === 0) $h[] = 'Authorization: Bearer ' . $k;
  $since = gmdate('Y-m-d\TH:i:s\Z', time() - 86400 * max(1, min(90, (int)($in['days'] ?? 7))));
  [$code, $res] = http('GET', cfg('SUPABASE_URL') . '/rest/v1/plays?select=event,item,platform,device,created_at&created_at=gte.' . $since . '&limit=20000', $h);
  if ($code >= 300) fail('The plays table isn\'t set up yet (Supabase said ' . $code . ').', 502);
  out(['plays' => json_decode($res, true)]);
}

case 'traffic': {
  need('CF_API_TOKEN', 'Cloudflare'); need('CF_ACCOUNT_ID', 'Cloudflare account');
  $days = max(1, min(30, (int)($in['days'] ?? 7))); $from = gmdate('Y-m-d', time() - 86400 * ($days - 1));
  $f = '{date_geq: $from, requestHost: $host}';
  $q = 'query($acc: String!, $from: Date!, $host: String!) { viewer { accounts(filter: {accountTag: $acc}) {'
    . " daily: rumPageloadEventsAdaptiveGroups(limit: 100, filter: $f, orderBy: [date_ASC]) { count sum { visits } dimensions { date } }"
    . " refs: rumPageloadEventsAdaptiveGroups(limit: 8, filter: $f, orderBy: [sum_visits_DESC]) { sum { visits } dimensions { refererHost } }"
    . " countries: rumPageloadEventsAdaptiveGroups(limit: 8, filter: $f, orderBy: [sum_visits_DESC]) { sum { visits } dimensions { countryName } }"
    . " devices: rumPageloadEventsAdaptiveGroups(limit: 5, filter: $f, orderBy: [sum_visits_DESC]) { sum { visits } dimensions { deviceType } } } } }";
  [$code, $res] = http('POST', 'https://api.cloudflare.com/client/v4/graphql', ['Authorization: Bearer ' . cfg('CF_API_TOKEN'), 'Content-Type: application/json'],
    json_encode(['query' => $q, 'variables' => ['acc' => cfg('CF_ACCOUNT_ID'), 'from' => $from, 'host' => cfg('SITE_HOST')]]));
  $j = json_decode($res, true);
  if ($code >= 300 || !empty($j['errors'])) fail('Cloudflare: ' . ($j['errors'][0]['message'] ?? $code), 502);
  out($j['data']['viewer']['accounts'][0] ?? []);
}

case 'ann_list': {
  [$raw] = gh_file('public/announcements.json'); $j = json_decode($raw, true) ?: ['items' => []];
  out(['items' => $j['items'] ?? []]);
}

case 'ann_save': {
  $items = $in['items'] ?? null; if (!is_array($items)) fail('Nothing to save.');
  $clean = [];
  foreach (array_slice($items, 0, 30) as $i) {
    $t = trim($i['title'] ?? ''); if ($t === '') continue;
    $url = trim($i['url'] ?? ''); if ($url && !preg_match('#^https?://#', $url)) $url = '';
    $a = ['id' => preg_replace('/[^a-z0-9-]/', '', $i['id'] ?? '') ?: 'a' . time() . rand(10, 99), 'date' => $i['date'] ?? gmdate('c'),
      'eyebrow' => mb_substr(trim($i['eyebrow'] ?? 'Announcement'), 0, 30), 'title' => mb_substr($t, 0, 90), 'body' => mb_substr(trim($i['body'] ?? ''), 0, 400),
      'popup' => !empty($i['popup']), 'cta' => mb_substr(trim($i['cta'] ?? ''), 0, 24)];
    if ($url) $a['url'] = $url;
    if (!empty($i['target']['surah'])) $a['target'] = ['surah' => (int)$i['target']['surah']];
    $clean[] = $a;
  }
  [$raw, $sha] = gh_file('public/announcements.json');
  gh_put('public/announcements.json', enc(['items' => $clean]), $in['message'] ?? 'Update announcements', $sha);
  out(['ok' => true, 'items' => $clean]);
}

default: fail('Unknown action.');
}
