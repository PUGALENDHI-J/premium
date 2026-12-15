<?php
/* =====================================================================
   ENIYAN TEX MART — one-time share-preview setup (for Hostinger / any PHP host)
   1. Upload the whole website.   2. Open  https://YOUR-DOMAIN/set-domain.php  once.
   It turns the share-preview tags (og:image, og:url, canonical, schema) into full
   https:// addresses for your domain, writes sitemap.xml + robots.txt, then deletes itself.
   Run it again (re-upload) only if you move to a different domain.
   ===================================================================== */
header('Content-Type: text/html; charset=utf-8');
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') || (($_SERVER['SERVER_PORT'] ?? '') == '443');
$host  = $_SERVER['SERVER_NAME'] ?? '';
if (!$host || filter_var($host, FILTER_VALIDATE_IP)) $host = preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '');
$host  = preg_replace('/[^a-z0-9.\-]/i', '', $host);
if (!$host || $host === 'localhost') { exit('Open this file on your live domain, e.g. https://yourdomain.com/set-domain.php'); }
$path  = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
$base  = ($https ? 'https' : 'http') . '://' . $host . $path;
$toAbs = function ($v) use ($base) {
  if ($v === '' || preg_match('#^(https?:)?//#i', $v) || $v[0] === '#') return $v;
  if ($v === './' || $v === 'index.html') return $base . '/';
  return $base . '/' . ltrim($v, './');
};
$fixLd = function ($node) use (&$fixLd, $toAbs, $base) {
  if (is_array($node)) {
    foreach ($node as $k => $v) {
      if (is_string($v) && in_array($k, ['url','logo','image','item','target','@id'], true)) $node[$k] = preg_match('#^(assets/|[a-z0-9\-]+\.html|\#)#i', $v) ? ($v[0] === '#' ? $base . '/' . $v : $toAbs($v)) : $v;
      else $node[$k] = $fixLd($v);
    }
    if (($node['@type'] ?? '') === 'ClothingStore' && empty($node['url'])) $node['url'] = $base . '/';
    if (($node['@type'] ?? '') === 'WebSite' && empty($node['url'])) $node['url'] = $base . '/';
  }
  return $node;
};
$files = glob(__DIR__ . '/*.html'); $done = 0; $urls = [];
foreach ($files as $f) {
  $h = file_get_contents($f); $o = $h; $name = basename($f);
  $h = preg_replace_callback('#<(meta|link)\b([^>]*?)\sdata-abs([^>]*)>#i', function ($m) use ($toAbs) {
    $tag = $m[0];
    $tag = preg_replace_callback('#\b(content|href)="([^"]*)"#', function ($a) use ($toAbs) { return $a[1] . '="' . htmlspecialchars($toAbs(html_entity_decode($a[2])), ENT_QUOTES) . '"'; }, $tag);
    $tag = str_replace(' data-abs', '', $tag);
    if (stripos($tag, 'og:image"') !== false && strpos($tag, 'https://') !== false) $tag .= "\n" . str_replace('og:image"', 'og:image:secure_url"', $tag);
    return $tag;
  }, $h);
  $h = preg_replace_callback('#(<script type="application/ld\+json">)(.*?)(</script>)#s', function ($m) use ($fixLd) {
    $j = json_decode($m[2], true); if (!is_array($j)) return $m[0];
    return $m[1] . json_encode($fixLd($j), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . $m[3];
  }, $h);
  if ($h !== $o) { file_put_contents($f, $h); $done++; }
  if (!in_array($name, ['404.html', 'product.html'], true) && stripos($h, 'noindex') === false) {
    $img = '';
    if (strpos($name, 'product-') === 0 && preg_match('#<meta property="og:image" content="([^"]+)"#', $h, $im)) $img = $im[1];
    $urls[] = '  <url><loc>' . htmlspecialchars($name === 'index.html' ? $base . '/' : $base . '/' . $name) . '</loc><lastmod>' . date('Y-m-d') . '</lastmod>' . ($img ? '<image:image><image:loc>' . htmlspecialchars($img) . '</image:loc></image:image>' : '') . '</url>';
  }
}
file_put_contents(__DIR__ . '/sitemap.xml', "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\" xmlns:image=\"http://www.google.com/schemas/sitemap-image/1.1\">\n" . implode("\n", $urls) . "\n</urlset>\n");
file_put_contents(__DIR__ . '/robots.txt', "User-agent: *\nAllow: /\nDisallow: /_dev/\nSitemap: $base/sitemap.xml\n");
$deleted = @unlink(__FILE__);
echo "<!doctype html><meta name=viewport content='width=device-width'><body style='font:16px system-ui;max-width:640px;margin:40px auto;padding:0 20px;line-height:1.6'>";
echo "<h2 style='color:#4b1d31'>Share previews are set up ✔</h2><p>Domain: <b>" . htmlspecialchars($base) . "</b><br>Pages updated: <b>$done</b><br>Sitemap: <a href='sitemap.xml'>sitemap.xml</a> (" . count($urls) . " pages)</p>";
echo "<p>Next: paste your link into <a href='https://developers.facebook.com/tools/debug/'>Facebook Sharing Debugger</a> and press <i>Scrape again</i> so Facebook/WhatsApp refresh the preview. Submit sitemap.xml in Google Search Console.</p>";
echo $deleted ? "<p style='color:#16a34a'>This setup file deleted itself.</p>" : "<p style='color:#c7362a'>Please delete set-domain.php from the File Manager.</p>";
