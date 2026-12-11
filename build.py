#!/usr/bin/env python3
"""Build a self-contained site from editable sources; no dependency install required."""
import base64
from pathlib import Path

root = Path(__file__).resolve().parent
source = root / 'src'
html = (source / 'template.html').read_text()
replacements = {
    '__BASE_CSS__': (source / 'base.css').read_text(),
    '__DETAIL_CSS__': (source / 'details.css').read_text(),
    '__LOGO__': 'data:image/png;base64,' + base64.b64encode((source / 'logo.png').read_bytes()).decode(),
    '__PLACE_DATA__': (source / 'place-data.json').read_text(),
    '__BUILDING_DATA__': (source / 'building-data.json').read_text(),
    '__LIBRARY__': '<script>' + (source / 'three.min.js').read_text() + '</script>',
    '__APP__': '<script>' + (source / 'app.js').read_text() + '</script>',
    '__ENHANCEMENTS__': '<script>' + (source / 'enhancements.js').read_text() + '</script>',
}
for marker, value in replacements.items():
    if marker not in html:
        raise ValueError('Missing template marker: ' + marker)
    html = html.replace(marker, value)
(root / 'index.html').write_text(html)
print('Built index.html:', len(html.encode()), 'bytes')
