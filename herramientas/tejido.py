# Teje las imágenes del diseño: ceinture fléchée dibujada hebra por hebra (dibujo propio, sin fotos).
# Cada puntada es una hebra de lana torcida, inclinada hacia la flecha; la luz sale del relieve, no de un degradado.
# Uso: python herramientas/tejido.py [carpeta]   → app/img/cinta.png, app/img/portada.jpg
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as gf, map_coordinates
SAL = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'img')
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
ROJO, AZUL, CIELO, BLANCO, OCRE, NOCHE = map(hx, ('#b8142c', '#1550a0', '#74b6d8', '#efe8d8', '#d99a35', '#18244a'))
HILOS = [(BLANCO, 3), (CIELO, 4), (AZUL, 6), (NOCHE, 2), (OCRE, 4), (ROJO, 10), (BLANCO, 2), (NOCHE, 2), (ROJO, 7)]
PER = sum(n for _, n in HILOS); TABLA = np.array([c for c, n in HILOS for _ in range(n)])
LARGO = 1.9 # la puntada es más larga que alta: se ve la hebra, no un cuadro
def azar(i, j, k=0): # número fijo por puntada, entre 0 y 1
    x = np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return x - np.floor(x)
def color(cu, cv, alto, per=None):
    """color de la hebra: cu, cv = columna y fila de la puntada"""
    fino = alto / 32.; m = np.abs(cv + .5 - alto / 2) / fino; per_ = per; u = cu * (PER * round(per * LARGO / fino / PER) / per if per else LARGO / fino); q = u + 1.5 * m - np.floor(m / 5) * 4.5 + (azar(np.mod(cu, per) if per else cu, cv, 9) - .5) * .5 # cada 5 filas la flecha da un diente: las llamas
    c = TABLA[np.floor(q).astype(int) % PER].copy(); c[m < 1.4] = ROJO; b = m > 16 - 1.6; c[b] = NOCHE
    iu = np.mod(cu, per) if per else cu
    return c * (1 + (azar(iu, cv) - .5) * .20)[..., None] + ((azar(iu, cv, 3) - .5) * 14)[..., None] * np.array([1, .4, -.8]) # lana teñida a mano: ninguna puntada es igual
def tela(U, V, alto, per=None):
    """Devuelve color y relieve. U, V en puntadas."""
    best = np.full(U.shape, 9.); c0 = np.zeros(U.shape); r0 = np.zeros(U.shape); A = np.zeros(U.shape); B = np.zeros(U.shape); ca, sa = np.cos(.50), np.sin(.50)
    fila = np.floor(V)
    for dv in (-1, 0, 1):
        r = fila + dv; des = np.where(np.mod(r, 2) < 1, 0, .5); col = np.floor(U - des)
        for du in (-1, 0, 1):
            c = col + du; iu = np.mod(c, per) if per else c
            x = (U - (c + .5 + des) + (azar(iu, r, 1) - .5) * .18) * LARGO; y = V - (r + .5) + (azar(iu, r, 2) - .5) * .14
            y = np.where(r + .5 < alto / 2, y, -y); a = x * ca + y * sa; b = -x * sa + y * ca; d = (a / 1.42) ** 2 + (b / .50) ** 2
            k = d < best; best = np.where(k, d, best); c0 = np.where(k, c, c0); r0 = np.where(k, r, r0); A = np.where(k, a, A); B = np.where(k, b, B)
    r0 = np.clip(r0, 0, alto - 1); C = color(c0, r0, alto, per); iu = np.mod(c0, per) if per else c0; f = azar(iu, r0, 5) * 6.28
    torsion = np.sin((A * 1.5 + B * 1.8) * 6.28 + f) # dos cabos torcidos
    fibra = np.sin(B * 21 + A * 4 + f) * .5 + np.sin(B * 34 - A * 6 + f * 2) * .5
    alt = np.sqrt(np.clip(1.12 - best, 0, 1)); C = C * (1 + .055 * torsion + .05 * fibra)[..., None]; C *= np.clip(.50 + .62 * alt, 0, 1.06)[..., None] # sombra entre hebras
    return C, alt + .07 * torsion
def luz(H, esc): # sol de invierno, bajo y desde arriba a la izquierda
    gy, gx = np.gradient(H * esc); n = np.sqrt(gx ** 2 + gy ** 2 + 1); return (gx * .42 + gy * .60 + .68) / n
def cinta(alto=30, px=5, ss=3):
    n = 80; W, h = round(n * px * LARGO), alto * px; mar = 9; Hh = h + 2 * mar; y, x = np.mgrid[0:Hh * ss, 0:W * ss] / ss + .5 / ss
    w = 2 * np.pi / W; on = 1.5 * np.sin(x * w * 3 + 1) + .9 * np.sin(x * w * 7 + 2.2) + .5 * np.sin(x * w * 17) # el canto no es una regla
    V = (y - mar - on * .8) / px; U = (x + 2.2 * np.sin(y * .05 + x * w * 2)) / W * n; C, H = tela(U, V, alto, n)
    m = np.clip(1 - (np.abs(V - alto / 2) / (alto / 2)) ** 6, 0, 1); Hm = H * 1.5 * ss + np.sqrt(m) * 5 * ss + 2.2 * ss * np.sin(x * w * 2 + y * .02)
    L = np.pad(Hm, ((0, 0), (12, 12)), 'wrap'); L = luz(gf(L, .8), .5)[:, 12:-12]; C = np.clip(C * (.42 + .86 * L)[..., None], 0, 255)
    a = np.clip((np.minimum(V, alto - V) + .12) * 5, 0, 1); im = np.dstack([C, a * 255]).astype('uint8')
    im = Image.fromarray(im, 'RGBA').resize((W, Hh), Image.LANCZOS); im.save(os.path.join(SAL, 'cinta.png'), optimize=True)
def portada(W=1500, H=640, sal=1800, fondo='#0b3f94'):
    ss = 2; w, h = W * ss, H * ss; F = hx(fondo); rng = np.random.default_rng(11); ruido = lambda s, a: (lambda n: n / np.abs(n).max() * a)(gf(rng.standard_normal((h // 4, w // 4)), s / 4 * ss)); gran = lambda n: np.asarray(Image.fromarray(n.astype('float32')).resize((w, h), Image.BICUBIC), float)
    y, x = np.mgrid[0:h, 0:w].astype(float); x /= ss; y /= ss; im = np.empty((h, w, 3)); im[:] = F
    im *= (1 + gran(ruido(3, .012)))[..., None]
    cy = lambda t: 292 - 74 * np.sin((t + 60) / 262.) + t * .03; dy = lambda t: -74 / 262. * np.cos((t + 60) / 262.) + .03
    fin, semi, alto = 1085, 118, 60; pto = 2 * semi / alto * LARGO; tt = np.linspace(-200, 1700, 4000); arco = np.cumsum(np.sqrt(1 + dy(tt) ** 2)) * (tt[1] - tt[0])
    k = np.sqrt(1 + dy(x) ** 2); d = (y - cy(x)) / k; X = x - d * dy(x) / k; k = np.sqrt(1 + dy(X) ** 2); d = (y - cy(X)) / k; s = np.interp(X, tt, arco)
    onda = 2.2 * np.sin(s / 41) + 1.5 * np.sin(s / 17 + 1) + .8 * np.sin(s / 7.3); se = semi * (1 - .05 * np.sin(s / 210 + .5)) + np.where(d < 0, onda, -onda * .7) # ancho y cantos irregulares
    dentro = (np.abs(d) < se) & (X < fin + 3 * np.sin(d / 9))
    def sombra(mask, dx, dyy, r, a, caja=None):
        x0, y0, x1, y1 = caja or (0, 0, w, h); g = gf(mask[y0:y1, x0:x1].astype(float), r * ss, mode='nearest'); g = np.pad(g, ((int(dyy * ss), 0), (int(dx * ss), 0)), 'edge')[:y1 - y0, :x1 - x0]; im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - a * g[..., None]) + hx('#031232') * (a * g[..., None])
    # flecos: cordones de dos cabos, cada uno con su caída; los de atrás primero
    n = 23; yf, ang = cy(fin), np.arctan(dy(fin)); ca, sa = np.cos(ang), np.sin(ang); a = (x - fin) * ca + (y - yf) * sa; b = -(x - fin) * sa + (y - yf) * ca; cols = [ROJO, BLANCO, CIELO, AZUL, OCRE, ROJO, NOCHE, ROJO]
    sombra(dentro, 12, 24, 20, .5); sombra(dentro, 3, 6, 4, .45)
    pelusa = []
    for i in rng.permutation(n):
        v0 = -semi + 8 + (2 * semi - 16) * i / (n - 1); La = 235 + rng.uniform(-24, 40); ab = v0 * .34 + rng.uniform(-13, 13); f = rng.uniform(0, 6.3); on = rng.uniform(5, 11); col = cols[i % 8]; rad = rng.uniform(4.2, 5.2)
        t = np.clip(a / La, 0, 1); cen = v0 + ab * t ** 1.5 + on * np.sin(t * 4.6 + f) * t; e = b - cen; pend = np.gradient(cen, axis=1) * ss; e = e / np.sqrt(1 + pend ** 2)
        nudo = 2.6 * np.exp(-((a - 9) / 5) ** 2) + 2.4 * np.exp(-((a - La + 16) / 5) ** 2); R = (rad + nudo + .35 * np.sin(a / 2.3 + f)) * np.where(a > La - 12, .8, 1); m = (a > -34) & (a < La - 6 + 3 * np.sin(e * 2 + f)) & (np.abs(e) < R)
        ys, xs = np.where(m[::4, ::4]); caja = (max(0, xs.min() * 4 - 60), max(0, ys.min() * 4 - 60), min(w, xs.max() * 4 + 90), min(h, ys.max() * 4 + 120)); sombra(m, 5, 10, 6, .42, caja); sombra(m, 1.5, 3, 1.6, .4, caja)
        z = np.sqrt(np.clip(1 - (e / R) ** 2, 0, 1)); fase = (a / 8.2 + e / R * .42 + f); tor = np.abs(np.sin(fase * np.pi)); fib = np.sin((a * .9 - e * 2.6) * 2.6 + f)
        lz = (.42 + .50 * z - .20 * e / R) * (.62 + .46 * tor ** .6) * (1 + .06 * fib); im[m] = np.clip(col * (1.12 * lz)[..., None], 0, 255)[m]
        ex = fin + La * ca - (v0 + ab + on * np.sin(4.6 + f)) * sa; ey = yf + La * sa + (v0 + ab + on * np.sin(4.6 + f)) * ca
        for _ in range(17): pelusa.append((ex - 9 * ca, ey - 9 * sa, ang + rng.uniform(-.5, .5) + ab / La, rng.uniform(9, 24), col * rng.uniform(.65, 1.1), 200)) # punta deshilachada
        for _ in range(26): u = rng.uniform(0, 1) * La; tu = u / La; c_ = v0 + ab * tu ** 1.5 + on * np.sin(tu * 4.6 + f) * tu + rad * rng.choice([-1, 1]); pelusa.append((fin + u * ca - c_ * sa, yf + u * sa + c_ * ca, rng.uniform(0, 6.3), rng.uniform(3, 8), col, 70))
    # la tela
    dx_, dy_ = gran(ruido(26, 3.2)), gran(ruido(22, 2.6)) # la tensión de la mano no es pareja
    U, V = (s + dx_) / pto, (d + dy_ + semi) / (2 * semi) * alto; V = np.clip(V, .02, alto - .02); C, rel = tela(U, V, alto)
    q = np.clip(np.abs(d) / se, 0, 1); pl = 21 * np.sin(s / 104 + d / 120 + 1.1) + 7 * np.sin(s / 47 - d / 80 + .4) + gran(ruido(30, 11)); alt = rel * 1.5 * ss + np.sqrt(np.clip(1 - q ** 7, 0, 1)) * 7 * ss + pl * ss * .95
    lz = luz(gf(alt, .7), .50); amb = 1 - .32 * q ** 9; C = C * (.36 + .92 * lz)[..., None] * amb[..., None]; C += 20 * np.clip(lz - .86, 0, 1)[..., None]
    C *= (1 + gran(ruido(1.2, .05)))[..., None]; C = np.clip(C, 0, 255); borde = np.clip((se - np.abs(d)) * 1.2, 0, 1)[..., None]; im[dentro] = (C * borde + im * (1 - borde))[dentro]
    # remate: una vuelta de cordón cierra la tela antes de los flecos
    e = X - fin + 2; R = 6 + .5 * np.sin(d / 5); m = (np.abs(e) < R) & (np.abs(d) < semi - 1); z = np.sqrt(np.clip(1 - (e / R) ** 2, 0, 1)); tor = np.abs(np.sin((d / 9 + e / R * .4) * np.pi)); im[m] = np.clip(NOCHE * 1.5 * ((.4 + .6 * z - .2 * e / R) * (.6 + .5 * tor ** .6))[..., None], 0, 255)[m]
    # pelusa de lana en los cantos y sobre la tela
    for _ in range(2100):
        u = rng.uniform(-20, fin); l_ = rng.choice([-1, 1]); v = l_ * (semi - 1 + rng.uniform(-3, 1)); g = np.arctan(dy(u)); pelusa.append((u - v * np.sin(g), cy(u) + v * np.cos(g), g + l_ * rng.uniform(.2, 1.5) + (np.pi if rng.random() < .4 else 0) * 0, rng.uniform(4, 11), NOCHE * 1.9 if rng.random() < .8 else ROJO, 60))
    for _ in range(1500):
        u = rng.uniform(-20, fin - 10); v = rng.uniform(-.93, .93) * semi; g = np.arctan(dy(u)); pelusa.append((u - v * np.sin(g), cy(u) + v * np.cos(g), rng.uniform(0, 6.3), rng.uniform(4, 10), hx('#fff4e2'), 34))
    capa = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(capa)
    for px, py, an, la, c_, al in pelusa:
        cur = rng.uniform(-.12, .12); pts = []; X_, Y_ = px, py
        for _ in range(7): pts.append((X_ * ss, Y_ * ss)); X_ += np.cos(an) * la / 6; Y_ += np.sin(an) * la / 6; an += cur * 2
        dr.line(pts, fill=tuple(int(min(255, q_)) for q_ in c_) + (al,), width=2 if al > 100 else 1)
    ca_ = np.asarray(capa, float); al = ca_[..., 3:] / 255; im = im * (1 - al) + ca_[..., :3] * al
    Image.fromarray(np.clip(im, 0, 255).astype('uint8')).resize((sal, int(sal * H / W)), Image.LANCZOS).save(os.path.join(SAL, 'portada.jpg'), quality=87, subsampling=0, optimize=True, progressive=True)
if __name__ == '__main__':
    q = sys.argv[2:] or ['cinta', 'portada']
    for n in q: globals()[n]()
    for f in ('cinta.png', 'portada.jpg'):
        p = os.path.join(SAL, f)
        if os.path.exists(p): print(f, Image.open(p).size, os.path.getsize(p) // 1024, 'KB')
    # copias a tamaño de pantalla (42 y 84 px de alto), filtradas aquí para que el navegador no las deje dentadas
    p = os.path.join(SAL, 'cinta.png')
    if 'cinta' in q and os.path.exists(p):
        i = Image.open(p).convert('RGBA'); W, H = i.size; t = Image.new('RGBA', (W * 3, H)); [t.paste(i, (W * k, 0)) for k in range(3)]
        for h in (42, 84): w = round(W * h / H); t.convert('RGBa').resize((w * 3, h), Image.LANCZOS).convert('RGBA').crop((w, 0, 2 * w, h)).save(os.path.join(SAL, f'cinta-{h}.png'), optimize=True)
