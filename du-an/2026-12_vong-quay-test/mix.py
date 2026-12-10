# Mix: nhạc gốc (music/score.wav) + nền (tivi ù, phố đêm) + tiếng động theo events.json + giọng (voice/*.wav, VoiceStudio) → out/mix.wav
# Chạy: <LIB>/.venv/bin/python mix.py   (LIB trong môi trường hoặc mặc định đường dẫn thư viện)
import sys, os, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import maximum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))
def _lib():   # thư viện Lemo-Opuscar: biến LIB, không có thì đi lên tới thư mục xưởng có symlink lib/
    d = os.path.dirname(os.path.abspath(__file__))
    while d != '/' and not os.path.exists(os.path.join(d, 'lib')): d = os.path.dirname(d)
    return os.path.realpath(os.path.join(d, 'lib'))
LIB = os.environ.get('LIB') or _lib()
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import *   # noqa: F401,F403  (SR, noise, lp, hp, bp, whoosh, thump, step, ding, pop, click, clack, compress, limit, add, brown, norm, t_, env_exp)

E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; N = int(round(DUR * SR))
tt = np.arange(N) / SR
rng = np.random.default_rng(35)

def curve(keys): k = np.array(keys, float); return np.interp(tt, k[:, 0], k[:, 1])
def stereo(x, pan=0.0): return np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.414, x * np.sin((pan + 1) * np.pi / 4) * 1.414], 1)
def fit(x): return np.pad(x, (0, max(0, N - len(x))))[:N]

# —— custom foley ——
def S(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
def tick(v=1.0): return S(click(1.6 + rng.random() * .2, v) * .6, clack(2.2, .3 * v) * .4)
def sting(v=1.0): return norm(S(ding(1) * .6, whoosh(.4, .5) * .4)) * v
def glint(v=1.0):
    d = 1.0; t = t_(d); x = sum(a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / tau) for f, a, tau in [(3520, 1, .35), (5274, .6, .25), (7040, .4, .18), (4186, .5, .3)])
    return norm(x * np.minimum(1, t / .003)) * v * .7
def jingle(v=1.0):
    out = np.zeros(int(.6 * SR))
    for k in range(9):
        s = int((rng.random() * .35) * SR); c = clack(3.0 + rng.random(), .3 + rng.random() * .5); out[s:s + len(c)] += c[:len(out) - s]
    return norm(hp(out, 1500)) * v
def crton(v=1.0):
    d = .9; t = t_(d); whine = np.sin(2 * np.pi * 15734 * t) * .08 * np.minimum(1, t / .2)
    return norm(S(thump(1, 60) * .9, hp(noise(d), 4000) * np.exp(-t / .05) * .3 + whine)) * v
def crtoff(v=1.0):
    d = .6; t = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(1200 * np.exp(-t / .1) + 60) / SR) * np.exp(-t / .2) * .6 + lp(noise(d), 800) * np.exp(-t / .08)) * v
def tapenoise(d=.4, v=1.0):
    t = t_(d); x = bp(noise(d), 800, 6000) * (.6 + .4 * np.sin(2 * np.pi * 13 * t)) + np.sin(2 * np.pi * np.cumsum(400 + 300 * np.sin(2 * np.pi * 5 * t)) / SR) * .3
    return norm(x * np.sin(np.pi * t / d)) * v
def breath(d=2.0, v=1.0):
    out = np.zeros(int(d * SR)); k = 0; tt0 = 0
    while tt0 < d - .25:
        L = .18 if k % 2 == 0 else .22; seg = bp(noise(L), 500 if k % 2 == 0 else 700, 2400) * np.sin(np.pi * t_(L) / L) ** 1.5
        s = int(tt0 * SR); out[s:s + len(seg)] += seg[:len(out) - s] * (1.0 if k % 2 else .7); tt0 += L + .06; k += 1
    return norm(out) * v
def squeak(v=1.0):
    d = .35; t = t_(d); f = 1700 + 900 * np.sin(np.pi * t / d * .8)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return norm(x * (.6 + .4 * np.sign(np.sin(2 * np.pi * 38 * t))) * np.sin(np.pi * t / d) + bp(noise(d), 2000, 6000) * .2) * v
def rattle(v=1.0):
    d = .7; t = t_(d); x = bp(noise(d), 300, 3000) * (np.abs(np.sin(2 * np.pi * 21 * t)) ** 4) * np.exp(-t / .25)
    x += sum(np.sin(2 * np.pi * f * t) * np.exp(-t / .3) * .2 for f in (420, 690, 1130))
    return norm(x) * v
def fall(v=1.0): return whoosh(.35, v)
def land(v=1.0):
    d = 1.4; t = t_(d); sub = np.sin(2 * np.pi * np.cumsum(45 + 70 * np.exp(-t / .05)) / SR) * np.exp(-t / .35)
    return norm(sub + lp(noise(d), 1500) * np.exp(-t / .06) * .8 + hp(noise(d), 3000) * np.exp(-t / .01) * .3) * v
def debris(v=1.0):
    out = np.zeros(int(.8 * SR))
    for k in range(14):
        s = int((rng.random() ** 1.5 * .6) * SR); c = clack(.6 + rng.random() * .8, .2 + rng.random() * .5); out[s:s + len(c)] += c[:len(out) - s]
    return norm(lp(out, 3500)) * v
def buzz(d=.4, v=1.0):
    t = t_(d); x = (2 * ((t * 120) % 1) - 1) * .5 + bp(noise(d), 2000, 8000) * .2
    gate = (np.floor(t * 12) % 2 == 0).astype(float) * .8 + .2
    return norm(lp(x, 4000) * gate) * v
def humbed(d, v=1.0):
    t = t_(d); x = (2 * ((t * 120) % 1) - 1) * .3 + np.sin(2 * np.pi * 240 * t) * .2
    return lp(x, 900) * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .2) * v * .5
def skid(d=.5, v=1.0):
    t = t_(d); x = bp(noise(d), 900, 5000) * (1 - t / d) ** .7 * (.7 + .3 * np.sin(2 * np.pi * 60 * t))
    q = squeak(.4); x[:len(q)] += q[:len(x)]
    return norm(x) * v
def swish(v=1.0): return whoosh(.22, v)
def gulp(v=1.0):
    d = .4; t = t_(d); f = 220 * np.exp(-t / .12) + 90
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-((t - .12) / .06) ** 2) + np.sin(2 * np.pi * np.cumsum(f * 1.6) / SR) * np.exp(-((t - .27) / .05) ** 2) * .7
    return norm(lp(x, 1500)) * v
def kstep(v=1.0): return S(step(v) * .6, thump(.4 * v, 140) * .4)
def runstep(v=1.0):
    d = .12; t = t_(d); x = lp(noise(d), 1200) * np.exp(-t / .02) + np.sin(2 * np.pi * 90 * t) * np.exp(-t / .03) * .8 + hp(noise(d), 4000) * np.exp(-t / .03) * .25   # wet slap
    return norm(x) * v
def freeze_hit(v=1.0):
    d = .6; t = t_(d); x = hp(noise(d), 1500) * np.exp(-t / .05) + np.sin(2 * np.pi * 180 * t) * np.exp(-t / .08) * .6
    c = clack(.7, 1); x[:len(c)] += c
    return norm(x) * v

sfxb = np.zeros((N, 2))
for ev in E['ev']:
    ty, t, v, pan = ev['type'], ev['t'], ev.get('v', 1.0), ev.get('pan', 0.0)
    if ty == 'voice': continue
    x = {'tick': lambda: tick(v), 'sting': lambda: sting(v), 'whoosh': lambda: whoosh(.35, v), 'ding': lambda: ding(v) * .7, 'pop': lambda: pop(v) * .5,
         'crton': lambda: crton(v), 'crtoff': lambda: crtoff(v), 'tapenoise': lambda: tapenoise(ev.get('d', .4), v), 'step': lambda: runstep(v),
         'breath': lambda: breath(ev.get('d', 2), v), 'kstep': lambda: kstep(v), 'glint': lambda: glint(v), 'squeak': lambda: squeak(v), 'rattle': lambda: rattle(v),
         'fall': lambda: fall(v), 'land': lambda: land(v), 'debris': lambda: debris(v), 'buzz': lambda: buzz(ev.get('d', .4), v), 'hum': lambda: humbed(ev.get('d', 1), v),
         'jingle': lambda: jingle(v), 'skid': lambda: skid(ev.get('d', .5), v), 'swish': lambda: swish(v), 'gulp': lambda: gulp(v), 'hatpop': lambda: pop(v) * .6,
         'hatland': lambda: thump(v, 160) * .5, 'freeze': lambda: freeze_hit(v)}.get(ty)
    if x is None: print('no sound for', ty); continue
    G = {'tick': .55, 'step': .55, 'kstep': .5, 'breath': .35, 'glint': .55, 'whoosh': .6, 'land': 1.0, 'hum': .6}.get(ty, .7)
    add(sfxb, x().astype(float), t, G, pan)

# —— beds: TV hum (wheel), night street (chase onwards) ——
tvhum = (lp(noise(DUR), 3000) * .02 + np.sin(2 * np.pi * 59.94 * tt) * .02) * curve([(0, 0), (.4, 1), (9.6, 1), (10, 0), (DUR, 0)])
street = lp(brown(DUR), 500) * .5 + bp(noise(DUR), 1500, 5000) * .03
drips = np.zeros(N)
for k in range(60):
    s = int((10 + rng.random() * 20) * SR); d = click(.6 + rng.random() * .5, .15 + rng.random() * .2); drips[s:s + len(d)] += d[:N - s]
amb = street * curve([(0, 0), (9.9, 0), (10.1, .5), (18.4, .4), (18.42, 0), (18.98, 0), (19.0, .45), (29.6, .45), (29.62, 0), (DUR, 0)]) + drips * .5 * curve([(0, 0), (10, 1), (29.6, 1), (29.62, 0), (DUR, 0)])
ambS = stereo(amb, 0) + stereo(tvhum, 0)

# —— voices ——
DURS = json.load(open(os.path.join(HERE, 'voice', 'dur.json')))
vob = np.zeros((N, 2)); act = np.zeros(N)
VO = {e['id']: e['t'] for e in E['ev'] if e['type'] == 'voice'}
for k, t in VO.items():
    y, sr = sf.read(os.path.join(HERE, 'voice', k + '.wav')); y = y if y.ndim == 1 else y.mean(1)
    if sr != SR: y = resample_poly(y, SR, sr)
    y = hp(y, 90); y = limit(y / max(1e-9, np.abs(y).max()) * .9, .5, .005) / .5; y = compress(y, .3, 3.0)
    if k.startswith('tt'): y = y * 1.0
    if k == 'tt2': y = lp(y, 7000) * 1.1   # off-screen, behind you: a little duller, not quieter
    s = int(t * SR); e = min(N, s + len(y)); vob[s:e] += stereo(y[:e - s], -.08 if k.startswith('tt') else .08); act[s:e] = 1

# —— score + ducking ——
mus, sr = sf.read(os.path.join(HERE, 'music', 'score.wav'))
mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
duck = 1 - .64 * np.clip(uniform_filter1d(maximum_filter1d(act, int(.3 * SR)), int(.25 * SR)), 0, 1)
duck2 = 1 - .3 * np.clip(uniform_filter1d(maximum_filter1d(act, int(.3 * SR)), int(.25 * SR)), 0, 1)
def rms(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
# balance by RMS: voice ≈ 10 dB above the ducked music at the lines
vsl = act > 0
MUS = 1.0; VOX = 10 ** ((rms((mus * duck[:, None])[vsl]) + 10 - rms(vob[vsl])) / 20)
SFX, AMB = .55, .9
mix = mus * MUS * duck[:, None] + ambS * AMB * duck2[:, None] + sfxb * SFX * duck2[:, None] + vob * VOX
mix *= .98 / np.percentile(np.abs(mix), 99.99)
for c in range(2): mix[:, c] = limit(mix[:, c], .97)
print('mix peak', round(float(np.abs(mix).max()), 3), 'rms dB', round(rms(mix), 1))
for nm, x in [('music', mus * MUS * duck[:, None]), ('amb', ambS * AMB), ('sfx', sfxb * SFX), ('voice', vob * VOX)]: print(f'{nm:6s} {rms(x):6.1f} dB')
for k, t in VO.items():
    a, b = int(t * SR), int((t + DURS[k]) * SR)
    print(k, 'voice', round(rms((vob * VOX)[a:b]), 1), 'music', round(rms((mus * duck[:, None])[a:b]), 1), 'sfx', round(rms((sfxb * SFX * duck2[:, None])[a:b]), 1))
for nm, a, b in [('wheel', 0, 10), ('chase', 10, 16), ('dead', 16, 18.4), ('silence', 18.45, 18.95), ('land', 19, 22), ('two', 22, 27), ('bust', 27, 29.6), ('sil2', 29.65, 29.95), ('end', 30, 35)]:
    print(f'section {nm:8s} {rms(mix[int(a * SR):int(b * SR)]):6.1f} dB')
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
