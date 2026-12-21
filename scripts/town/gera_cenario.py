"""
Transforma a pixel art v2 do Gemini no cenário do rodapé da town.

1. acha os fios na imagem, guarda a curva de cada um e apaga o traço
   (no site os fios são simulados, então não podem estar no fundo);
2. apaga pássaros e gotinhas azuis (viram sprites e pacotes animados);
3. reduz para uma grade real de 960x260 com 4 tons, 1 pixel de arte = 1 pixel.

Saída: src/town/cenario/fundo.png (índices no canal R, ver TONS) e fios.json.
Uso: python3 gera_cenario.py   (precisa de pillow e numpy)
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

AQUI = Path(__file__).parent
SAIDA = AQUI.parent.parent / "src/town/cenario"
W, H = 960, 260
# canal R do PNG: céu (transparente), papel (corpo opaco), traço leve, traço, azul
TONS = dict(ceu=0, papel=1, leve=2, tinta=3, azul=4)

# Pontos aproximados de cada fio, em pixels da v2 (1920x520). O traço exato é achado abaixo.
FIOS = {
    "a0": [(0, 281), (100, 279), (192, 262)],
    "b0": [(0, 290), (100, 288), (200, 273)],
    "c0": [(0, 331), (100, 330), (206, 316)],
    "a1": [(222, 265), (320, 279), (500, 288), (680, 284), (824, 261)],
    "b1": [(228, 272), (320, 284), (500, 297), (680, 290), (830, 271)],
    "c1": [(216, 318), (350, 332), (500, 339), (700, 333), (834, 320)],
    "a2": [(858, 267), (960, 281), (1095, 286), (1180, 280), (1255, 263)],
    "b2": [(860, 275), (960, 288), (1085, 294), (1180, 286), (1262, 271)],
    "c2": [(846, 319), (960, 331), (1040, 336), (1180, 329), (1266, 317)],
    "a3": [(1290, 264), (1380, 278), (1500, 285), (1640, 277), (1710, 264)],
    "b3": [(1292, 273), (1380, 285), (1500, 291), (1640, 284), (1716, 271)],
    "c3": [(1280, 318), (1360, 329), (1500, 336), (1640, 331), (1724, 318)],
    "a4": [(1748, 260), (1820, 274), (1919, 282)],
    "b4": [(1750, 270), (1820, 284), (1919, 291)],
    "c4": [(1736, 318), (1820, 327), (1919, 331)],
    "d4": [(1753, 321), (1830, 333), (1890, 338), (1919, 340)],
}
# onde o fio passa por trás ou rente a outro traço: não apaga nada (fio, x0, x1)
PULAR = [("a1", 676, 790), ("b1", 676, 790), ("c3", 1366, 1438)]
# postes de luz: (x do poste, x da luminária), em pixels de arte
LUMINARIAS = [(105, 118), (636, 617), (865, 846)]
# pássaros e enfeites dos fios (x0, y0, x1, y1)
APAGAR = [
    (284, 256, 324, 286), (1108, 262, 1168, 296), (1082, 280, 1096, 292), (1398, 270, 1410, 283),
    (1550, 276, 1580, 288), (1668, 262, 1711, 300), (1304, 318, 1330, 331),
    (216, 312, 250, 330), (1222, 312, 1262, 332), (1674, 312, 1719, 332), (1748, 312, 1764, 326),
]


def achar(cinza, pts, folga=7):
    """Caminho mais escuro perto da curva aproximada (programação dinâmica)."""
    xs = np.arange(pts[0][0], pts[-1][0] + 1)
    # curva suave pelos pontos: polinômio de grau baixo
    px, py = np.array(pts, float).T
    base = np.polyval(np.polyfit(px, py, min(len(pts) - 1, 3)), xs)
    k = np.arange(-folga, folga + 1)
    ys = np.clip(np.round(base)[:, None] + k, 0, cinza.shape[0] - 1).astype(int)
    custo = cinza[ys, xs[:, None]].astype(float) + np.abs(k) * 5
    ac = custo.copy()
    volta = np.zeros(ac.shape, int)
    for i in range(1, len(xs)):
        d = int(round(base[i]) - round(base[i - 1]))
        for j in range(len(k)):
            op = [(ac[i - 1, m] + 25 * abs(m - j - d), m) for m in range(max(0, j + d - 1), min(len(k), j + d + 2))]
            c, m = min(op) if op else (1e9, j)
            ac[i, j] += c
            volta[i, j] = m
    j = int(ac[-1].argmin())
    cam = []
    for i in range(len(xs) - 1, -1, -1):
        cam.append(ys[i, j])
        j = volta[i, j]
    return xs, np.array(cam[::-1])


def main():
    rgb = np.array(Image.open(AQUI / "v2-gemini.png").convert("RGB")).astype(int)
    cinza = rgb.mean(2)
    limpo = cinza.copy()
    curvas = {}
    for nome, pts in FIOS.items():
        xs, ys = achar(cinza, pts)
        for x, y in zip(xs, ys):
            if any(n == nome and x0 <= x <= x1 for n, x0, x1 in PULAR): continue
            a = b = y
            while a > 0 and cinza[a - 1, x] < 190: a -= 1
            while b < 519 and cinza[b + 1, x] < 190: b += 1
            # fio sozinho tem 1 a 3 px; mais que isso é outro desenho cruzando
            if b - a + 1 <= 5: limpo[max(0, a - 1):b + 2, x] = 247
        # curva de repouso lisa, em pixels de arte
        fit = np.polyfit(xs / 2, ys / 2, 4 if len(pts) > 3 else 2)
        gx = np.linspace(xs[0] / 2, xs[-1] / 2, 25)
        curvas[nome] = [[round(float(x), 1), round(float(np.polyval(fit, x)), 2)] for x in gx]
    for x0, y0, x1, y1 in APAGAR:
        limpo[y0:y1, x0:x1] = 247
    limpo[:4] = 247

    p = np.array(Image.fromarray(limpo.clip(0, 255).astype("uint8")).resize((W, H), Image.BOX)).astype(int)
    azul = np.array(Image.fromarray((rgb[..., 2] - rgb[..., 0]).clip(0, 255).astype("uint8")).resize((W, H), Image.BOX))
    idx = np.full((H, W), TONS["papel"], "uint8")
    idx[p < 198] = TONS["leve"]
    idx[p < 140] = TONS["tinta"]
    idx[(azul > 70) & (p < 225)] = TONS["azul"]
    for poste, luz in LUMINARIAS:
        s = 1 if luz > poste else -1
        for i in range(3, abs(luz - poste) - 2):  # braço que sobe do poste
            idx[165 - min(4, i // 2), poste + s * i] = TONS["tinta"]
        idx[159:163, luz - 4:luz + 5] = TONS["tinta"]
        idx[160:162, luz - 3:luz + 4] = TONS["papel"]
        idx[162, luz - 2:luz + 3] = TONS["azul"]
    # céu = vazio ligado ao topo; o resto do papel fica opaco e tapa as estrelas
    fila = [(x, 0) for x in range(W) if idx[0, x] == TONS["papel"]]
    while fila:
        x, y = fila.pop()
        if 0 <= x < W and 0 <= y < H and idx[y, x] == TONS["papel"]:
            idx[y, x] = TONS["ceu"]
            fila += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    tela = Image.fromarray(idx)
    SAIDA.mkdir(parents=True, exist_ok=True)
    tela.save(SAIDA / "fundo.png", optimize=True)
    (SAIDA / "fios.json").write_text(json.dumps(curvas, separators=(",", ":")) + "\n")


main()
