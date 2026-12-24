"""Render src/icon.svg to the PNG sizes phones ask for. Needs: pip install cairosvg pillow"""
import io
from pathlib import Path
import cairosvg
from PIL import Image
R = Path(__file__).parent.parent
OUT = R / 'vendor' / 'icons'
OUT.mkdir(parents=True, exist_ok=True)
svg = (R / 'src' / 'icon.svg').read_bytes()
def png(n): return Image.open(io.BytesIO(cairosvg.svg2png(svg, output_width=n, output_height=n))).convert('RGB')
png(192).save(OUT / 'icon-192.png'); png(512).save(OUT / 'icon-512.png'); png(180).save(OUT / 'apple-touch-icon.png')
# Android crops this one to a circle, so the face is drawn a little smaller
svg = svg.replace(b'<g id="face">', b'<g id="face" transform="translate(41 50) scale(.84)">')
png(512).save(OUT / 'maskable-512.png')
