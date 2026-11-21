import cv2, numpy as np, sys, os
from multiprocessing import Pool
from scipy.ndimage import gaussian_filter1d, median_filter

D = np.load('data.npz')
FR, MK, LM = D['frames'], D['masks'], D['lms']
MK = MK.reshape(MK.shape[0], 960, 540)
N = len(FR); FW, FH = 540, 960
OW, OH = 1920, 1080
FPS = 30
S = 0.95  # frame px -> stage px

# ---------- landmark cleanup ----------
P = LM[:, :, :2] * [FW, FH]
P = median_filter(P, size=(5, 1, 1), mode='nearest')
P = gaussian_filter1d(P, 1.2, axis=0, mode='nearest')
VIS = LM[:, :, 2]
torso = np.linalg.norm(P[:, 11] - P[:, 12], axis=1)
torso = gaussian_filter1d(np.clip(torso, 60, 200), 5)

hip = P[:, 23:25].mean(1)
hip_s = gaussian_filter1d(hip, 25, axis=0, mode='nearest')
BASE = np.array([OW / 2, 1080 - 920 * S * 0 + 0])
def offset(i):
    # stage = frame*S + off ; keep smoothed hip at stage x=960, y fixed-ish
    ox = OW / 2 - hip_s[i, 0] * S
    oy = 190 - (hip_s[i, 1] - hip_s[:, 1].mean()) * S * 0.8
    return np.array([ox, oy])
OFF = np.array([offset(i) for i in range(N)])
def to_stage(i, p):
    return np.asarray(p) * S + OFF[i]

# ---------- timeline ----------
def env(t, a, b, fade=0.3):
    return float(np.clip(min((t - a) / fade, (b - t) / fade), 0, 1))
ARM_SEGS = [(1.3, 3.7), (6.5, 8.7)]
def arms_amt(t):
    return max(env(t, a, b) for a, b in ARM_SEGS)

# impact detection
def speed(j):
    v = np.r_[[0], np.linalg.norm(np.diff(P[:, j], axis=0), axis=1)]
    return v / torso
cands = []
for j in (13, 14, 15, 16, 25, 26):
    sp = gaussian_filter1d(speed(j), 1.0)
    w = 0.6 if j in (13, 14, 25, 26) else 1.0  # elbows/knees count more
    for i in range(3, N - 3):
        if sp[i] == sp[i - 3:i + 4].max() and sp[i] / w > 0.0:
            cands.append((sp[i] / w * (1.0 if j in (15, 16) else 1.6), i, j))
cands.sort(reverse=True)
HITS = []
for sc, i, j in cands:
    t = i / FPS
    if sc < 0.4 or t < 0.8 or t > 11.3: continue
    if arms_amt(t) > 0.5: continue
    if any(abs(i - h[0]) < 20 for h in HITS): continue
    HITS.append((i, j, sc))
HITS.sort()
print('hits', [(round(i / FPS, 2), j, round(s, 2)) for i, j, s in HITS], file=sys.stderr)
rng = np.random.default_rng(7)
HITDATA = []
for i, j, sc in HITS:
    v = P[i, j] - P[max(i - 3, 0), j]
    d = v / (np.linalg.norm(v) + 1e-6)
    # push outward horizontally from body
    side = np.sign(P[i, j, 0] - P[i, 23:25, 0].mean()) or 1
    d = np.array([side * 0.8, -0.6])
    d /= np.linalg.norm(d)
    HITDATA.append(dict(i=i, j=j, dir=d, spin=rng.choice([-1, 1]) * rng.uniform(400, 700),
                        sparks=rng.uniform(0, 2 * np.pi, 26), sl=rng.uniform(0.5, 1.0, 26),
                        hue=rng.integers(0, 2)))

# ---------- static stage ----------
SX0, SY0, SX1, SY1 = 150, 30, 1770, 860
def make_bg():
    y = np.linspace(0, 1, OH)[:, None, None]
    bg = np.zeros((OH, OW, 3), np.float32) + (0.02 + 0.03 * y) * np.array([1.0, 0.6, 0.7])
    # screen
    scr = np.zeros((OH, OW), np.float32); scr[SY0:SY1, SX0:SX1] = 1
    scr = cv2.GaussianBlur(scr, (0, 0), 3)
    gx, gy = np.meshgrid(np.arange(OW), np.arange(OH))
    grid = (((gx - SX0) % 80 < 1.5) | ((gy - SY0) % 80 < 1.5)).astype(np.float32) * 0.012
    vign = 1 - 0.5 * (((gx - OW / 2) / (OW / 2)) ** 2 + ((gy - 440) / 600) ** 2)
    screen_col = (0.035 + grid) * np.clip(vign, 0, 1)
    bg += (scr * screen_col)[..., None] * np.array([1.2, 0.9, 0.8])
    # frame edge of screen
    cv2.rectangle(bg, (SX0 - 6, SY0 - 6), (SX1 + 6, SY1 + 6), (0.06, 0.06, 0.07), 6)
    # floor
    fl = np.clip((gy - SY1 - 10) / 220, 0, 1)
    bg[gy > SY1 + 10] = 0
    bg += (fl * 0.05)[..., None] * np.array([0.6, 0.8, 1.0]) * (1 - np.abs(gx - OW / 2) / OW)[..., None]
    return bg, scr
BG, SCR = make_bg()
yy, xx = np.mgrid[0:FH, 0:FW]
EDGEF = (np.clip(xx / 25, 0, 1) * np.clip((FW - 1 - xx) / 25, 0, 1) * np.clip(yy / 25, 0, 1)).astype(np.float32)
GX, GY = np.meshgrid(np.arange(OW), np.arange(OH))

def audience(t):
    a = np.zeros((OH, OW), np.uint8)
    r2 = np.random.default_rng(3)
    for k in range(16):
        x = int(k * 128 + r2.uniform(-30, 30)); h = r2.uniform(0, 40)
        bob = 4 * np.sin(t * 3 + k * 1.7) * (k % 3 == 0)
        y = int(1010 + h + bob)
        cv2.ellipse(a, (x, y), (52, 66), 0, 0, 360, 255, -1, cv2.LINE_AA)
        cv2.ellipse(a, (x, y + 110), (120, 70), 0, 0, 360, 255, -1, cv2.LINE_AA)
    return a.astype(np.float32) / 255

# ---------- helpers ----------
def glowify(L, strength=0.8, sig=18):
    sm = cv2.resize(L, (OW // 4, OH // 4), interpolation=cv2.INTER_AREA)
    g1 = cv2.GaussianBlur(sm, (0, 0), sig / 4)
    g2 = cv2.GaussianBlur(sm, (0, 0), sig / 1.5)
    g = cv2.resize(g1 * 0.6 + g2 * 0.8, (OW, OH), interpolation=cv2.INTER_LINEAR)
    return L + g * strength

def arm_mask(i, side):
    s, e, w, ix = (11, 13, 15, 19) if side == 0 else (12, 14, 16, 20)
    tw = torso[i]
    m = np.zeros((FH, FW), np.uint8)
    pts = [P[i, k].astype(int) for k in (s, e, w, ix)]
    hand = (P[i, w] + (P[i, ix] - P[i, w]) * 1.6).astype(int)
    cv2.line(m, tuple(pts[0]), tuple(pts[1]), 255, int(tw * 0.42), cv2.LINE_AA)
    cv2.line(m, tuple(pts[1]), tuple(pts[2]), 255, int(tw * 0.36), cv2.LINE_AA)
    cv2.line(m, tuple(pts[2]), tuple(hand), 255, int(tw * 0.40), cv2.LINE_AA)
    cv2.circle(m, tuple(hand), int(tw * 0.28), 255, -1, cv2.LINE_AA)
    # remove torso
    c = P[i, [11, 12, 24, 23]]
    cen = c.mean(0); c = cen + (c - cen) * np.array([0.72, 0.9])
    cv2.fillPoly(m, [c.astype(np.int32)], 0, cv2.LINE_AA)
    m = (m.astype(np.float32) / 255) * (MK[i].astype(np.float32) / 255)
    return cv2.GaussianBlur(m, (0, 0), 1.5), P[i, s]

ARM_COLORS = [np.array(c, np.float32) for c in [(1.0, 0.35, 1.0), (0.2, 0.85, 1.0), (1.0, 0.8, 0.25)]]  # BGR
def draw_arms(t, i, L):
    a = arms_amt(t)
    if a <= 0: return 0
    tot = 0
    for side in (0, 1):
        sh_now = to_stage(i, P[i, 11 if side == 0 else 12])
        sgn = 1 if side == 0 else -1
        for k, (ang, dl) in enumerate([(-34, 3), (34, 6), (68, 9)]):
            ak = np.clip(a * 3 - k * 0.6, 0, 1)
            if ak <= 0: continue
            j = max(i - dl, 0)
            m, sh_old = arm_mask(j, side)
            ang2 = sgn * (ang + 6 * np.sin(t * 4 + k))
            R = cv2.getRotationMatrix2D((0, 0), ang2, S)
            Mx = R.copy()
            Mx[:, 2] = sh_now - R[:, :2] @ sh_old
            src = np.dstack([FR[j].astype(np.float32) / 255, m])
            wp = cv2.warpAffine(src, Mx, (OW, OH), flags=cv2.INTER_LINEAR)
            mm = wp[..., 3:4] * ak
            col = ARM_COLORS[k]
            tex = wp[..., :3]
            lum = tex.mean(2, keepdims=True)
            L += mm * (0.55 * tex + 0.45 * lum * col + 0.08 * col) * 0.8
            edge = np.abs(cv2.Laplacian(wp[..., 3], cv2.CV_32F, ksize=3))[..., None]
            L += np.clip(edge * 2, 0, 1) * col * ak * 0.9
            tot += ak
    return tot

def draw_trails(t, i, L):
    lay = np.zeros((OH, OW, 3), np.float32)
    for j, col in ((15, (1.0, 0.9, 0.2)), (16, (0.9, 0.3, 1.0))):
        n = 12
        for k in range(n):
            a, b = i - k - 1, i - k
            if a < 0: break
            p0 = to_stage(i, P[a, j]); p1 = to_stage(i, P[b, j])  # in current stage frame
            f = 1 - k / n
            cv2.line(lay, tuple(p0.astype(int)), tuple(p1.astype(int)), tuple(c * f for c in col),
                     max(1, int(14 * f)), cv2.LINE_AA)
    L += lay * 0.9

def draw_shadow(t, i, L):
    j = max(i - 5, 0)
    m = MK[j].astype(np.float32) / 255
    M = np.array([[S * 1.35, 0, 0], [0, S * 1.35, 0]], np.float32)
    feet = np.array([FW / 2, FH])
    st = to_stage(j, feet)
    M[:, 2] = st + np.array([0, -60]) - M[:, :2] @ feet
    w = cv2.warpAffine(m, M, (OW, OH))
    w = cv2.GaussianBlur(w, (0, 0), 6)
    pulse = 0.5 + 0.5 * np.sin(t * 2.2)
    L += w[..., None] * np.array([0.5, 0.15, 0.3 + 0.2 * pulse], np.float32) * 0.16

def figure_pts(phase):
    # simple humanoid, local coords (0,0)=pelvis, height ~ 1.0 units
    fl = np.sin(phase * 25) * 0.6
    J = {}
    J['pelvis'] = np.array([0, 0]); J['neck'] = np.array([0, -0.42]); J['head'] = np.array([0, -0.56])
    def limb(base, a1, l1, a2, l2):
        k = base + l1 * np.array([np.sin(a1), np.cos(a1)])
        e = k + l2 * np.array([np.sin(a2), np.cos(a2)])
        return k, e
    J['lk'], J['lf'] = limb(J['pelvis'], 0.5 + fl, 0.25, 0.2 + fl, 0.25)
    J['rk'], J['rf'] = limb(J['pelvis'], -0.6 - fl, 0.25, -0.1, 0.25)
    J['le'], J['lh'] = limb(J['neck'], 2.4 + fl, 0.2, 2.9 + fl, 0.2)
    J['re'], J['rh'] = limb(J['neck'], -2.2 - fl, 0.2, -2.8, 0.2)
    return J

def draw_hits(t, i, L, extra):
    flash = 0; shake = np.zeros(2)
    for h in HITDATA:
        dt = (i - h['i']) / FPS
        if dt < 0 or dt > 1.6: continue
        p = to_stage(h['i'], P[h['i'], h['j']])
        hot = np.array([0.3, 0.6, 1.0]) if h['hue'] == 0 else np.array([1.0, 0.5, 0.2])
        if dt < 0.5:  # shockwave
            r = 30 + dt * 900; th = max(1, int(26 * (1 - dt / 0.5)))
            cv2.circle(L, tuple(p.astype(int)), int(r), tuple(hot * (1 - dt / 0.5) * 1.5), th, cv2.LINE_AA)
            cv2.circle(L, tuple(p.astype(int)), int(r * 0.6), tuple(np.ones(3) * (1 - dt / 0.5)), max(1, th // 2), cv2.LINE_AA)
            for a, sl in zip(h['sparks'], h['sl']):
                d = np.array([np.cos(a), np.sin(a)])
                r0 = 40 + dt * 1300 * sl; r1 = r0 + 90 * sl * (1 - dt / 0.5)
                cv2.line(L, tuple((p + d * r0).astype(int)), tuple((p + d * r1).astype(int)),
                         tuple(np.array([0.7, 0.95, 1.0]) * (1 - dt / 0.5) * 1.5), 3, cv2.LINE_AA)
        flash = max(flash, np.exp(-dt * 12) * 0.5)
        if dt < 0.25:
            shake += rng_shake(i) * 14 * (1 - dt / 0.25)
        # the opponent getting knocked out of him
        T = dt
        sc = 360 * (1 - 0.6 * min(T / 1.4, 1))
        pos = p + h['dir'] * (T * 1250 - T * T * 300) + np.array([0, 520 * T * T])
        rot = np.deg2rad(h['spin'] * T)
        alpha = np.clip(1 - (T - 0.9) / 0.7, 0, 1) * np.clip((T - 0.05) / 0.08, 0, 1)
        J = figure_pts(T + h['i'])
        cR = np.array([[np.cos(rot), -np.sin(rot)], [np.sin(rot), np.cos(rot)]])
        W2 = {k: (pos + cR @ (v * sc)).astype(int) for k, v in J.items()}
        col = tuple((np.array([0.25, 0.25, 1.0]) if h['hue'] == 0 else np.array([0.2, 0.55, 1.0])) * alpha * 1.4)
        thick = max(3, int(sc * 0.075))
        lay = np.zeros_like(L)
        for a, b in [('pelvis', 'neck'), ('pelvis', 'lk'), ('lk', 'lf'), ('pelvis', 'rk'), ('rk', 'rf'),
                     ('neck', 'le'), ('le', 'lh'), ('neck', 're'), ('re', 'rh')]:
            cv2.line(lay, tuple(W2[a]), tuple(W2[b]), col, thick, cv2.LINE_AA)
        cv2.circle(lay, tuple(W2['head']), int(sc * 0.09), col, -1, cv2.LINE_AA)
        # ghost trail copies
        for g in []:
            Tg = max(T - g * 0.04, 0)
            posg = p + h['dir'] * (Tg * 1300 - Tg * Tg * 250) + np.array([0, -60 * Tg + 400 * Tg * Tg * 0.6])
            cv2.circle(lay, tuple(posg.astype(int)), int(sc * 0.12), tuple(np.array(col) * 0.25 / g), -1, cv2.LINE_AA)
        L += lay
        extra.append(('IMPACT', alpha))
    return flash, shake

def rng_shake(i):
    r = np.random.default_rng(i)
    return r.uniform(-1, 1, 2)

FONT = cv2.FONT_HERSHEY_DUPLEX
def label(img, text, org, scale, col, a=1.0, th=1):
    if a <= 0: return
    cv2.putText(img, text, org, FONT, scale, tuple(int(c * a) for c in col), th, cv2.LINE_AA)

# ---------- render a frame ----------
def render(i):
    t = i / FPS
    L = np.zeros((OH, OW, 3), np.float32)
    extra = []
    draw_shadow(t, i, L)
    na = draw_arms(t, i, L)
    flash, shake = draw_hits(t, i, L, extra)
    draw_trails(t, i, L)
    L = glowify(L)
    if np.any(shake):
        M = np.float32([[1, 0, shake[0]], [0, 1, shake[1]]])
        L = cv2.warpAffine(L, M, (OW, OH), borderMode=cv2.BORDER_REFLECT)
    L = L + flash * np.array([0.08, 0.07, 0.06], np.float32)
    proj = L * SCR[..., None]
    out = BG + proj
    # light spill on floor from screen
    spill = cv2.resize(cv2.GaussianBlur(cv2.resize(proj[SY1 - 200:SY1], (96, 20)), (0, 0), 3), (OW, 200))
    out[SY1 + 10:SY1 + 210] += spill[::-1] * 0.25 * np.linspace(1, 0, 200)[:, None, None]

    # performer
    f = FR[i].astype(np.float32) / 255
    m = MK[i].astype(np.float32) / 255
    m = cv2.GaussianBlur(m, (0, 0), 1.2) * EDGEF
    # stage grade: contrast, slightly cool, warm key from front
    lum = f.mean(2, keepdims=True)
    g = np.clip((f - 0.45) * 1.25 + 0.42, 0, 1)
    g = g * 0.85 + lum * 0.15
    g = g * np.array([1.02, 0.98, 1.05])
    # rim light from projection colors
    er = cv2.GaussianBlur(m, (0, 0), 5)
    rim = np.clip(m - er, 0, 1)[..., None] * 3
    M2 = np.float32([[S, 0, OFF[i, 0]], [0, S, OFF[i, 1]]])
    src = np.dstack([g, m, rim[..., 0]])
    wp = cv2.warpAffine(src, M2, (OW, OH), flags=cv2.INTER_LINEAR)
    pa = wp[..., 3:4]
    rimc = np.clip(cv2.resize(cv2.GaussianBlur(cv2.resize(L, (OW // 8, OH // 8)), (0, 0), 4), (OW, OH)), 0, 1)
    perf = wp[..., :3] + wp[..., 4:5] * (0.35 + rimc * 0.9)
    # spotlight on performer
    cx = OW / 2
    spot = np.exp(-(((GX - cx) / 520) ** 2 + ((GY - 520) / 700) ** 2))[..., None].astype(np.float32)
    perf = perf * (0.55 + 0.6 * spot)
    out = out * (1 - pa) + perf * pa
    # spotlight haze cone
    cone = np.clip(1 - np.abs(GX - cx) / (80 + GY * 0.45), 0, 1) * (GY < SY1 + 120)
    out += (cone * 0.035)[..., None].astype(np.float32) * np.array([0.9, 0.95, 1.0])
    # audience
    au = audience(t)[..., None]
    out = out * (1 - au) + au * 0.008

    img = (np.clip(out, 0, 1) ** (1 / 1.05) * 255).astype(np.uint8)
    # picture-in-picture original
    pip = cv2.resize(FR[i], (180, 320), interpolation=cv2.INTER_AREA)
    img[40:360, OW - 220:OW - 40] = pip
    cv2.rectangle(img, (OW - 221, 39), (OW - 39, 361), (200, 200, 200), 1)
    label(img, 'ORIGINAL', (OW - 214, 384), 0.6, (220, 220, 220))
    # effect labels
    y = 70
    label(img, 'STAGE PROJECTION MOCKUP', (40, y), 0.8, (235, 235, 235)); y += 34
    if na > 0:
        label(img, 'PROJECTION: 8 ARMS', (40, y), 0.7, (255, 120, 255), min(arms_amt(t) * 2, 1)); y += 30
    ia = max([a for k, a in extra if k == 'IMPACT'] + [0])
    if ia > 0:
        label(img, 'PROJECTION: IMPACT / KNOCKOUT', (40, y), 0.7, (90, 170, 255), ia); y += 30
    return img

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'still':
        for i in map(int, sys.argv[2:]):
            cv2.imwrite(f'frames/still_{i}.jpg', render(i))
        sys.exit()
    os.makedirs('out', exist_ok=True)
    with Pool(4) as pool:
        for k, img in enumerate(pool.imap(render, range(N), chunksize=4)):
            cv2.imwrite(f'out/{k:04d}.png', img)
