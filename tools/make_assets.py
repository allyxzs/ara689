#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif com PIL.

Cena: a casa de bonecas em corte da UI — telhado, lua, seis cômodos.
No GIF as luzes acendem na ordem da linha do tempo da demo
(quarto 06:30, cozinha 07:00, escritório 09:00, sala 22:30).
"""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
L, A = 960, 540

# (nome, coluna, linha, luz final, rótulo, quadro em que acende)
COMODOS = [
    ("quarto", 0, 0, 60, "06:30 Acordar suave", 2),
    ("banheiro", 1, 0, 0, "apagado hoje", 99),
    ("escritório", 2, 0, 80, "09:00 Expediente", 6),
    ("sala", 0, 1, 0, "22:30 Boa noite", 10),
    ("cozinha", 1, 1, 100, "07:00 Café da manhã", 4),
    ("varanda", 2, 1, 0, "sugestão: 18:50 💡", 8),
]


def fonte(tamanho, negrito=False):
    nome = "DejaVuSerif-Bold.ttf" if negrito else "DejaVuSerif.ttf"
    caminho = "/usr/share/fonts/truetype/dejavu/" + nome
    if os.path.exists(caminho):
        return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()


def cena(quadro=11):
    img = Image.new("RGB", (L, A), (29, 39, 51))
    dr = ImageDraw.Draw(img)
    # estrelas e lua
    for i in range(40):
        x = (i * 173) % L
        y = (i * 97) % 130
        dr.ellipse([x, y, x + 3, y + 3], fill=(200, 212, 222))
    dr.ellipse([856, 30, 912, 86], fill=(242, 231, 201))
    dr.ellipse([872, 24, 920, 80], fill=(29, 39, 51))
    dr.text((480, 40), "ARA 689 · Rotinas Domésticas", font=fonte(29, True),
            fill=(242, 231, 201), anchor="mm")
    dr.text((480, 72), "a casa de bonecas que aprende com você",
            font=fonte(17), fill=(169, 184, 196), anchor="mm")

    # telhado e chaminé
    dr.rectangle([726, 96, 762, 150], fill=(110, 74, 58), outline=(74, 47, 36), width=3)
    dr.polygon([(52, 168), (480, 92), (908, 168)], fill=(138, 74, 58),
               outline=(93, 50, 38), width=4)
    for x in range(120, 880, 36):
        dr.line([(x, 160), (x + 14, 128)], fill=(124, 64, 50), width=2)

    x0, y0, cw, ch = 86, 168, 262, 152
    for nome, col, lin, luz_final, rotulo, acende in COMODOS:
        luz = luz_final if quadro >= acende else 0
        if nome == "varanda" and quadro >= acende:
            luz = 55  # a sugestão acende a varanda no fim do GIF
        x, y = x0 + col * cw, y0 + lin * ch
        r = int(38 + 212 * luz / 100)
        g = int(48 + 166 * luz / 100)
        b = int(66 + 64 * luz / 100)
        dr.rectangle([x, y, x + cw, y + ch], fill=(r, g, b),
                     outline=(232, 220, 192), width=5)
        cor_texto = (43, 33, 24) if luz > 45 else (200, 212, 222)
        dr.text((x + 18, y + 16), nome, font=fonte(20, True), fill=cor_texto)
        # lâmpada
        lx, ly = x + cw - 34, y + 30
        if luz > 0:
            dr.ellipse([lx - 24, ly - 24, lx + 24, ly + 24],
                       outline=(255, 216, 115), width=3)
            dr.ellipse([lx - 12, ly - 12, lx + 12, ly + 12],
                       fill=(255, 216, 115), outline=(185, 138, 46), width=2)
        else:
            dr.ellipse([lx - 12, ly - 12, lx + 12, ly + 12],
                       fill=(57, 67, 78), outline=(185, 138, 46), width=2)
        # janela com cortina
        jx, jy = x + 26, y + 58
        dr.rectangle([jx, jy, jx + 64, jy + 62],
                     fill=(255, 226, 150) if luz > 0 else (24, 34, 46),
                     outline=(232, 220, 192), width=3)
        dr.line([(jx + 32, jy), (jx + 32, jy + 62)], fill=(232, 220, 192), width=3)
        dr.polygon([(jx, jy), (jx + 18, jy), (jx, jy + 40)], fill=(179, 84, 46))
        dr.polygon([(jx + 64, jy), (jx + 46, jy), (jx + 64, jy + 40)],
                   fill=(179, 84, 46))
        dr.text((x + 18, y + ch - 34), rotulo, font=fonte(15), fill=cor_texto)

    dr.rectangle([60, 472, 900, 488], fill=(74, 90, 67))
    dr.text((480, 512), "simulação local — nenhum dispositivo real é controlado",
            font=fonte(15), fill=(169, 184, 196), anchor="mm")
    return img


def main():
    assets = os.path.join(RAIZ, "assets")
    os.makedirs(assets, exist_ok=True)
    cena(11).save(os.path.join(assets, "print.png"))
    quadros = [cena(i).resize((720, 405)) for i in range(12)]
    quadros[0].save(os.path.join(assets, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=150, loop=0)
    print("assets gerados: print.png, demo.gif")


if __name__ == "__main__":
    main()
