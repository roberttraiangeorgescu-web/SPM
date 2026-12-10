"""Produce a static-hosting ZIP and a portable page for opening directly in a browser."""
import base64
import re
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
web, dist = root / 'web', root / 'dist'
dist.mkdir(exist_ok=True)
with zipfile.ZipFile(dist / 'SPM-website.zip', 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    for asset in sorted(web.rglob('*')):
        if asset.is_file():
            archive.write(asset, asset.relative_to(web))

def data_uri(filename, mime):
    payload = base64.b64encode((web / 'assets' / filename).read_bytes()).decode('ascii')
    return f'data:{mime};base64,{payload}'

html = (web / 'index.html').read_text().replace('<html lang=', '<html data-portable lang=', 1)
css = (web / 'style.css').read_text()
code = '\n'.join((web / name).read_text() for name in ['data.js', 'i18n.js', 'app.js'])
# The standalone file has no URL scope for a manifest or service worker.
html = re.sub(r'^\s*<link rel="(?:manifest|preload|apple-touch-icon)".*?>', '', html, flags=re.M)
html = re.sub(r'^\s*<script defer.*?</script>', '', html, flags=re.M)
html = html.replace('<link rel="stylesheet" href="./style.css">','<style>'+css+'</style>')
html = html.replace('</body>', '<script>'+code+'</script></body>')
for filename, mime in [('training.webp','image/webp'),('ciorba.webp','image/webp'),('barlow-condensed-bold.ttf','font/ttf'),('icon-192.png','image/png')]:
    html = html.replace('./assets/'+filename, data_uri(filename,mime))
license_text = (web / 'assets/OFL-BarlowCondensed.txt').read_text()
html = html.replace('</html>', '<script type="text/plain" id="font-license">'+license_text+'</script></html>')
(dist / 'SPM.html').write_text(html)
