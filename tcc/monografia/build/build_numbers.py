"""Carimba a numeração ABNT (canto superior direito, a partir da Introdução).
A contagem começa na folha de rosto: o número exibido é o índice da página
contando a capa como 0."""
import io, sys
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.units import cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

pdfmetrics.registerFont(TTFont("LibSans", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"))
src, out, first = sys.argv[1], sys.argv[2], int(sys.argv[3])
r = PdfReader(src)
w = PdfWriter()
for i, p in enumerate(r.pages):
    if i >= first:
        W, H = float(p.mediabox.width), float(p.mediabox.height)
        buf = io.BytesIO()
        c = canvas.Canvas(buf, pagesize=(W, H))
        c.setFont("LibSans", 10)
        c.drawRightString(W - 2 * cm, H - 2 * cm, str(i))
        c.save()
        buf.seek(0)
        p.merge_page(PdfReader(buf).pages[0])
    w.add_page(p)
w.add_metadata({"/Title": "Do mangue alagoano ao Grammy Latino", "/Author": "Glória Stephany; Ian Moura; Laura Simões; Nayanne Araújo"})
with open(out, "wb") as f:
    w.write(f)
print("ok", len(r.pages))
