"""Build a one-file preview (single HTML page + data/nsp.json beside it) from this site.

Usage:  python3 tools/make-single-file.py OUT.html
The preview loads three.js from the jsDelivr CDN and expects nsp.json next to it.
The website itself does not need this: deploy the folder as it is.
"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'preview.html')
h = (root / 'index.html').read_text()
css = (root / 'css/styles.css').read_text()
js = (root / 'js/app.js').read_text()
h = h.replace('data-map="data/nsp.json"', 'data-map="nsp.json"')
h = re.sub(r'<link rel="(icon|preload|modulepreload)"[^>]*>\n', '', h)
h = h.replace('<link rel="stylesheet" href="css/styles.css">', '<style>\n' + css + '</style>')
h = re.sub(r'<script type="importmap">.*?</script>',
           '<script type="importmap">\n{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}\n</script>', h, flags=re.S)
h = h.replace('<script type="module" src="js/app.js"></script>', '<script type="module">\n' + js + '</script>')
search = ('An interactive 3D miniature of Narsipatnam in Andhra Pradesh, built on the real street map with every road, tank, '
          'river bend and building footprint, drawn in a hand-inked paper style. Orbit the town, switch day and night, follow '
          'buses and autos, and open a detail page for each of 56 landmarks: temples, cinemas, malls, hospitals, schools and colleges, the police '
          'station and the bus station. Like a toy town, diorama or city explorer.')
h = h.replace('<meta name="theme-color"', f'<meta name="claude:search" content="{search}">\n<meta name="theme-color"')
h = re.sub(r'<title>.*?</title>', '<title>My town: Narsipatnam</title>', h)
out.write_text(h)
print('wrote', out)
