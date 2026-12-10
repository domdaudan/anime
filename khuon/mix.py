# Khuôn anime-pov: hoà âm theo cách của demo gốc (cel-anime-80s/demo/mix.py, lemo-opuscar @ 439b98a, MIT):
# nhạc gốc (music/score.wav) + nền (mưa, tiếng phố) + tiếng động theo events.json + giọng (voice/<id>.wav) → mix.wav
# Giọng: cắt đỉnh rồi nén, cân theo RMS sao cho lời to hơn nhạc đã hạ ~10 dB; nhạc hạ ~9 dB dưới lời, nền hạ ~3 dB.
# Người nói 'D' đi qua bộ lọc bộ đàm (380–2800 Hz) như gốc. Độ to cuối (−14 LUFS, loudnorm hai lượt) do core/render/mux.sh làm.
# Chạy: <lib>/.venv/bin/python mix.py   (build.sh đặt biến LIB)
import sys, os, json, numpy as np, soundfile as sf, librosa
from scipy.ndimage import maximum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))


def _lib():   # thư viện Lemo-Opuscar: biến LIB, không có thì đi lên tới thư mục xưởng có symlink lib/
    d = HERE
    while d != '/' and not os.path.exists(os.path.join(d, 'lib')): d = os.path.dirname(d)
    return os.path.realpath(os.path.join(d, 'lib'))
sys.path.insert(0, os.path.join(os.environ.get('LIB') or _lib(), 'core', 'audio'))
from sfx import *

E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; N = int(DUR * SR)
tt = np.arange(N) / SR
rng = np.random.default_rng(87)


def curve(keys):
    """Đường bao tuyến tính từng đoạn: [(t, v), ...] → giá trị mỗi mẫu"""
    k = np.array(keys, float); return np.interp(tt, k[:, 0], k[:, 1])


def stereo(x, pan=0.0):
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l * 1.414, x * r * 1.414], 1)


def S(*xs):   # cộng các đoạn dài ngắn khác nhau (đệm 0)
    n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)


# —— nền (đường bao theo giây của phim mẫu: mưa ở cảnh phố, nhỏ dần) ——
rain_g = curve([(0, .55), (4.0, .5), (4.2, .12), (8.2, .12), (8.3, 0), (DUR, 0)])
rain = hp(lp(noise(DUR), 7000), 300) * .18
drops = np.zeros(N); idx = rng.integers(0, N, 1200); drops[idx] = rng.uniform(.2, 1, len(idx)); drops = bp(drops, 2000, 9000) * 1.5
rain = (rain + drops) * rain_g
city = lp(brown(DUR), 350) * .1 * curve([(0, .5), (4.1, .35), (8.3, .2), (DUR, 0)])
amb = stereo(rain * .8, -.3) + stereo(np.roll(rain, 4801) * .8, .3) + stereo(city)


# —— tiếng động theo sự kiện (tên sự kiện do events() trong main.js đặt) ——
def sweep_noise(d, f0_, f1_, v=1.0):
    n = noise(d); out = np.zeros_like(n); step = 480
    for i in range(0, len(n), step):
        u = i / len(n); f = f0_ * (f1_ / f0_) ** u; m = min(len(n), i + step) - i; seg = bp(n[max(0, i - 2000):i + m], f * .7, min(f * 1.4, 20000))[-m:]; out[i:i + m] = seg   # đoạn cuối ngắn hơn step: cắt theo m, không lệch chỗ
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.5) * v
def squelch(v=1.0):   # bộ đàm: tiếng bấm + một chút nhiễu
    d = .16; x = hp(noise(d), 1500) * env_exp(d, .05); x[:200] += np.sin(2 * np.pi * 2000 * t_(200 / SR)) * .6
    return norm(bp(x, 800, 5000)) * v
def crt(on, v=1.0):   # tivi bóng đèn: bật = tiếng "thụp" cao áp + rít 15,7 kHz; tắt = rít tụt dần
    d = 1.2 if on else .6; x = t_(d)
    whine = np.sin(2 * np.pi * (15700 if on else 15700 - 4000 * x / d) * x) * .05 * np.exp(-x / (.8 if on else .25))
    th = thump(1, 60 if on else 45); th = np.pad(th, (0, max(0, len(x) - len(th))))[:len(x)]
    return (norm(th) * (.8 if on else .4) + whine + hp(noise(d), 4000) * .02 * np.exp(-x / .1)) * v

# —— tiếng chiêu thức, đánh nhau (từ phim Goku vs Trường Con, 10/12/2026) ——
def ting(v=1.0, f0=4200):   # kính loé: chuông cao, ngân ngắn
    d = .9; x = t_(d)
    y = sum(np.sin(2 * np.pi * f0 * k * x + k) * np.exp(-x / (.35 / k)) / k for k in (1, 1.5, 2.01, 2.76))
    return norm(y + hp(noise(d), 7000) * .08 * np.exp(-x / .05)) * v
def charge(d, v=1.0):   # tụ khí: ù trầm lên cao dần + gió xoáy dâng + điện lách tách dày dần, ngắt gọn ở cuối
    x = t_(d); u = x / d
    f = 70 * (3.2 ** u ** 1.3); ph = 2 * np.pi * np.cumsum(f) / SR
    hum = (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph + .5) + .2 * np.sign(np.sin(ph)) * .3) * (.3 + .7 * u)
    hum *= 1 + .25 * np.sin(2 * np.pi * (6 + 14 * u) * x)
    sw = sweep_noise(d, 300, 7000, 1.0) * (.2 + .8 * u ** 2)
    cr = np.zeros(len(x)); dens = (30 + 220 * u ** 1.5) / SR
    hit = rng.random(len(x)) < dens; cr[hit] = rng.uniform(-1, 1, hit.sum()); cr = bp(cr, 2500, 9000) * 3
    y = norm(hum) * .6 + norm(sw) * .35 + norm(cr) * .35 * (.3 + .7 * u)
    y *= np.minimum(1, (d - x) / .006)
    return norm(y) * v
def beam(d, v=1.0):   # tia Kamehameha: nổ khởi + gầm dải rộng rung đều, đuôi nhỏ dần
    x = t_(d); f = 55 + 10 * np.sin(2 * np.pi * 3 * x)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 1.2)
    roar_ = bp(noise(d), 180, 3200) * (1 + .35 * np.sin(2 * np.pi * 17 * x)) * np.exp(-x / .9)
    hiss = hp(noise(d), 4000) * np.exp(-x / .35) * .5
    att = np.minimum(1, x / .004)
    return norm((low * 1.2 + roar_ + hiss) * att * np.minimum(1, (d - x) / .3)) * v
def reflect(v=1.0):   # tia đâm vào kính: tiếng kim loại ngân (các hoạ âm không chẵn) + cái tách
    d = 1.6; x = t_(d)
    y = sum(np.sin(2 * np.pi * f * x) * np.exp(-x / tau) * a for f, tau, a in [(523, .9, 1), (1371, .6, .8), (2427, .45, .6), (3890, .3, .5), (5210, .2, .4), (7130, .12, .3)])
    return norm(S(norm(y), click(1.6, 1) * .6)) * v
def beamback(v=1.0):   # tia dội ngược: vút đi xuống + ù trượt giọng
    d = .9; x = t_(d); f = 900 * (.12 ** (x / d))
    y = sweep_noise(d, 7000, 300, 1.0) + np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 * np.sin(np.pi * x / d)
    return norm(y) * v
def sizzle(d, v=1.0):   # xèo xèo: lách tách cao, thưa dần
    x = t_(d); n = hp(noise(d), 3000); gate = (rng.random(len(x)) < (.02 + .05 * np.exp(-x / .6))).astype(float)
    gate = uniform_filter1d(gate, 60) * 40
    return norm(n * np.minimum(gate, 1) * np.exp(-x / (d * .6)) + hp(noise(d), 5000) * .1 * np.exp(-x / .4)) * v
def puff(v=1.0):   # phụt khói
    d = .45; x = t_(d)
    return norm(S(bp(noise(d), 200, 1800) * np.exp(-x / .09), pop(.8) * .5)) * v

sfxb = np.zeros((N, 2))
G = dict(tapenoise=.3, crton=.35, crtoff=.3, squelch=.2, tapeclick=.45, launch=.5, whoosh=.35, impact=1.0, land=1.0, button=.5,
         glint=.28, charge=.7, beam=.95, push=.4, reflect=.6, beamback=.6, fire=.9, explode=1.0, sizzle=.35, puff=.45)
for e in E['ev']:
    if 'd' in e: e['d'] = int(e['d'] * SR) / SR + .25 / SR
    ty, t0, v = e['type'], e['t'], e.get('v', 1.0); pan = 0.0
    if ty == 'squelch': x = squelch(v)
    elif ty == 'tapeclick': x = S(click(.55, v), np.pad(click(.7, .7), (int(.06 * SR), 0)))
    elif ty == 'launch': x = sweep_noise(.9, 400, 6000, v)
    elif ty == 'whoosh': x = sweep_noise(e.get('d', .5), 600, 5000, v); pan = .4 if e.get('d') is None else -.3
    elif ty == 'impact': x = norm(S(thump(1, 45), crash(.6) * .6, lp(noise(.35), 2500) * env_exp(.35, .08))) * v
    elif ty == 'land': x = norm(S(thump(1, 55), lp(noise(.3), 3000) * env_exp(.3, .06), crash(.5) * .4)) * v
    elif ty == 'button': x = S(click(.4, v), np.pad(clack(.6, .6), (int(.03 * SR), 0)))
    elif ty == 'tapenoise':   # nhiễu dò băng: xì + ù chao + lẹt xẹt
        d = e['d']; tt_ = t_(d); x = bp(noise(d), 1500, 9000) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 23 * tt_))) + np.sin(2 * np.pi * (60 + 30 * np.sin(2 * np.pi * 7 * tt_)) * tt_) * .5
        x = norm(x) * np.minimum(1, (d - tt_) / .08) * v
    elif ty == 'glint': x = ting(v); pan = .3
    elif ty == 'charge': x = charge(e['d'], v)
    elif ty == 'beam': x = beam(e['d'], v); pan = .15
    elif ty == 'push': x = S(click(1.3, v), np.pad(clack(1.5, .5 * v), (int(.05 * SR), 0))); pan = .3
    elif ty == 'reflect': x = reflect(v); pan = .25
    elif ty == 'beamback': x = beamback(v); pan = -.2
    elif ty == 'fire': x = norm(S(roar(e['d'], 1.0), ignite(1.0) * .8, lp(noise(e['d']), 300) * .5 * np.exp(-t_(e['d']) / 1.2))) * v
    elif ty == 'explode': x = norm(S(thump(1, 38), crash(1.0) * .8, rumble(2.8, 1.0) * .9, lp(noise(.6), 1200) * env_exp(.6, .15))) * v
    elif ty == 'splash': x = norm(S(lp(noise(.9), 1600) * env_exp(.9, .22), bp(noise(.5), 300, 1200) * env_exp(.5, .1) * .6, thump(.4, 70) * .3)) * v; pan = -.2
    elif ty == 'rubble': x = norm(S(crash(.5) * .5, lp(noise(1.3), 900) * env_exp(1.3, .45), thump(.6, 50) * .4)) * v; pan = .1
    elif ty == 'sizzle': x = sizzle(e['d'], v); pan = -.1
    elif ty == 'puff': x = puff(v)
    elif ty == 'crton': x = crt(True, v)
    elif ty == 'crtoff': x = crt(False, v)
    else:
        if ty != 'voice': print('bỏ qua sự kiện', ty)   # tên sự kiện gõ sai thì biết ngay
        continue
    add(sfxb, x, t0, G.get(ty, .4), pan)

# —— giọng ——
vob = np.zeros((N, 2)); VO = [(e['id'], e['t'], e.get('who', '')) for e in E['ev'] if e['type'] == 'voice']
for k, t0, who in VO:
    f = os.path.join(HERE, 'voice', k + '.wav')
    if not os.path.exists(f): print('thiếu giọng', k, '(chạy sh voice/run.sh)'); continue
    y, sr = sf.read(f); y = y if y.ndim == 1 else y.mean(1); y = librosa.resample(y, orig_sr=sr, target_sr=SR)
    y = hp(y, 90); y = y / (np.abs(y).max() + 1e-9)
    y = limit(y, .5, .005) / .5; y = compress(y, .3, 3.0)
    if who == 'D': y = radio(y) * .85; y = y + bp(noise(len(y) / SR), 1500, 4000) * .015
    y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * .12
    add(vob, y, t0, 1.0, 0.0)

# —— nhạc + hạ nhạc dưới lời ——
mus, sr = sf.read(os.path.join(HERE, 'music', 'score.wav'))
if sr != SR: mus = librosa.resample(mus.T, orig_sr=sr, target_sr=SR).T
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
act = (np.abs(vob).max(1) > .01).astype(float)
duck = 1 - .64 * np.clip(uniform_filter1d(maximum_filter1d(act, int(.3 * SR)), int(.25 * SR)), 0, 1)   # khoảng −9 dB
duck2 = 1 - .3 * np.clip(uniform_filter1d(maximum_filter1d(act, int(.3 * SR)), int(.25 * SR)), 0, 1)  # khoảng −3 dB
def rms(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
MUS, AMB, SFX = 1.0, .45, .8
vs = act > 0
VOX = 10 ** ((rms((mus * MUS * duck[:, None])[vs]) + 10 - rms(vob[vs])) / 20) if vs.any() else 1.0   # lời ≈ nhạc đã hạ + 10 dB
mix = mus * MUS * duck[:, None] + amb * AMB * duck2[:, None] + sfxb * SFX * duck2[:, None] + vob * VOX
mix *= .98 / np.percentile(np.abs(mix), 99.99)
for c in range(2): mix[:, c] = limit(mix[:, c], .97)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix peak', round(float(np.abs(mix).max()), 3), 'rms dB', round(rms(mix), 1))
for nm, x in [('music', mus * MUS), ('amb', amb * AMB), ('sfx', sfxb * SFX), ('voice', vob * VOX)]: print(f'{nm:7s} {rms(x):6.1f} dB')
for k, t0, who in VO:   # kiểm tra từng câu: lời phải to hơn nhạc ~10 dB
    a, b = int(t0 * SR), int((t0 + 1.2) * SR)
    print(k, 'voice', round(rms((vob * VOX)[a:b]), 1), 'music', round(rms((mus * MUS * duck[:, None])[a:b]), 1), 'sfx', round(rms((sfxb * SFX * duck2[:, None])[a:b]), 1))
