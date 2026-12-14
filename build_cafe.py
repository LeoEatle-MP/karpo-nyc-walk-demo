#!/usr/bin/env python3
"""Build the focused cafe scene independently of the larger city prototype."""
import base64
from pathlib import Path
root=Path(__file__).resolve().parent
src=root/'src'
html=(src/'cafe-template.html').read_text()
replacements={
    '__STYLE__':(src/'cafe.css').read_text(),
    '__THREE__':(src/'three.min.js').read_text(),
    '__LOADER__':(src/'GLTFLoader.js').read_text(),
    '__LOGO__':'data:image/png;base64,'+base64.b64encode((src/'logo.png').read_bytes()).decode(),
    '__PHOTO__':'data:image/jpeg;base64,'+base64.b64encode((root/'assets/caffe-reggio-exterior.jpg').read_bytes()).decode(),
    '__SCRIPT__':(src/'cafe-cups.js').read_text()+'\n'+(src/'cafe-walk.js').read_text()+'\n'+(src/'cafe-interactions.js').read_text()+'\n'+(src/'cafe-details.js').read_text()+'\n'+(src/'cafe.js').read_text().replace('__HUMAN__',base64.b64encode((root/'assets/pedestrian-woman.glb').read_bytes()).decode()).replace('__IDLE__',(root/'assets/pedestrian-idle.json').read_text()),
}
for marker,value in replacements.items():
    if marker not in html:
        raise ValueError('Missing cafe marker: '+marker)
    html=html.replace(marker,value)
(root/'cafe.html').write_text(html)
print('Built cafe.html:',len(html.encode()),'bytes')
