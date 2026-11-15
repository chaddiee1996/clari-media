"""TikTok 1080x1920 versions of 1080x1440 carousel slides: slide as a rounded card on a blurred copy of itself."""
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance
import sys, os, glob
def pad(src, out):
    im = Image.open(src).convert('RGB')
    bg = im.resize((1440, 1920), Image.LANCZOS).crop((180, 0, 1260, 1920)).filter(ImageFilter.GaussianBlur(60))
    bg = Image.blend(bg, Image.new('RGB', bg.size, (42, 17, 80)), 0.62)
    w = 960; h = round(im.height * w / im.width)
    card = im.resize((w, h), Image.LANCZOS)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), 44, fill=255)
    x, y = 60, 200
    sh = Image.new('L', (1080, 1920), 0); ImageDraw.Draw(sh).rounded_rectangle((x, y + 24, x + w, y + h + 24), 44, fill=150)
    sh = sh.filter(ImageFilter.GaussianBlur(36))
    bg.paste(Image.new('RGB', (1080, 1920), (12, 4, 28)), (0, 0), sh)
    bg.paste(card, (x, y), m)
    bg.save(out, quality=92)
for d_in, d_out in zip(sys.argv[1::2], sys.argv[2::2]):
    os.makedirs(d_out, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(d_in, '*.jpg'))):
        pad(f, os.path.join(d_out, os.path.basename(f)))
