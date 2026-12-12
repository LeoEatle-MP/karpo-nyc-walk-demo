#!/usr/bin/env python3
"""Build a self-contained site from editable sources; no dependency install required."""
import base64
import json
import runpy
from pathlib import Path

root = Path(__file__).resolve().parent
source = root / 'src'
html = (source / 'template.html').read_text()
photos = json.loads((source / 'facade-photos.json').read_text())
for photo in photos.values():
    photo['image'] = 'data:image/jpeg;base64,' + base64.b64encode((root / photo['image']).read_bytes()).decode()
replacements = {
    '__BASE_CSS__': (source / 'base.css').read_text(),
    '__DETAIL_CSS__': (source / 'details.css').read_text() + '\n' + (source / 'visual-polish.css').read_text(),
    '__LOGO__': 'data:image/png;base64,' + base64.b64encode((source / 'logo.png').read_bytes()).decode(),
    '__PLACE_DATA__': (source / 'place-data.json').read_text(),
    '__BUILDING_DATA__': (source / 'building-data.json').read_text(),
    '__LIBRARY__': '<script>' + (source / 'three.min.js').read_text() + '</script>',
    '__APP__': '<script>' + (source / 'app.js').read_text() + '</script>',
    '__PEOPLE__': '<script>' + (source / 'GLTFLoader.js').read_text() + '</script><script>' + (source / 'SkeletonUtils.js').read_text() + '</script><script>' + (source / 'people.js').read_text().replace('__HUMAN_MODEL__', base64.b64encode((root / 'assets/pedestrian-woman.glb').read_bytes()).decode()).replace('__WALK_SOURCE__', base64.b64encode((root / 'assets/pedestrian.glb').read_bytes()).decode()) + '</script>',
    '__ENHANCEMENTS__': '<script>' + (source / 'enhancements.js').read_text() + '</script><script>' + (source / 'real-exteriors.js').read_text().replace('__FACADE_PHOTOS__', json.dumps(photos, ensure_ascii=False)) + '</script><script>' + (source / 'city-realism.js').read_text() + '</script><script>' + (source / 'street-study.js').read_text() + '</script>',
}
for marker, value in replacements.items():
    if marker not in html:
        raise ValueError('Missing template marker: ' + marker)
    html = html.replace(marker, value)
(root / 'index.html').write_text(html)
print('Built index.html:', len(html.encode()), 'bytes')
runpy.run_path(str(root / 'build_cafe.py'))
