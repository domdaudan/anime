# -*- coding: utf-8 -*-
"""Vòng quay: nhạc gốc synth-funk / anime opening, tổng hợp bằng numpy + scipy (không cần numba).
120 BPM, 4/4, ô nhịp 2 s, La thứ ↔ Đô trưởng. Khớp từng đoạn với film.js (T):
  0–1.5   pad + chuông FM (tivi bật, tựa)
  1.5–6.5 vòng quay: arpeggio 16 nốt theo tốc độ bánh, hi-hat, kick; kèn đồng ở 5.0 (Am9) và 6.5 (Cmaj9)
  6.5–10  groove nhẹ chờ, fill trống 9.5 → 10
  10–16   rượt: trống gated, slap bass 16 nốt, kèn synth gấp, guitar chank; 15.0 nhấn (cận mắt)
  16–18.4 rút dần còn bass + hi-hat, lọc; 18.4–19 IM
  19      kèn + tom + crash (giày dậm); 19–22 groove nửa nhịp "ngầu"
  22–27   groove nhỏ dưới lời thoại; 25.6 kèn trượt xuống (thám tử chạy)
  27–29.6 Fmaj9 → G13 sáng lên; 29.6–30 IM
  30–35   kèn + chuông "còn tiếp", Cmaj9 ngân rồi tắt
Chạy: <LIB>/.venv/bin/python music/score.py → music/score.wav (48 kHz stereo, đúng 35.0 s)
"""
import os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, lfilter

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000; BPM = 120; BEAT = 60 / BPM; BAR = 4 * BEAT; DUR = 35.0; N = int(DUR * SR)
rng = np.random.default_rng(1987)
def T(bar, beat=0.0): return (bar * 4 + beat) * BEAT
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def ts(n): return np.arange(n) / SR
def noise(n): return rng.standard_normal(n)
def _sos(kind, f, o): return butter(o, f, kind, fs=SR, output='sos')
def lp(x, f, o=2): return sosfilt(_sos('low', min(f, SR / 2 - 100), o), x, axis=0)
def hp(x, f, o=2): return sosfilt(_sos('high', f, o), x, axis=0)
def bp(x, lo, hi, o=2): return sosfilt(_sos('band', [lo, min(hi, SR / 2 - 100)], o), x, axis=0)

def saw(freq, phase0=0.0):
    dt = np.asarray(freq, dtype=float) / SR
    ph = (phase0 + np.cumsum(dt)) % 1.0; y = 2 * ph - 1
    m = ph < dt; x = ph[m] / dt[m]; y[m] -= x + x - x * x - 1
    m = ph > 1 - dt; x = (ph[m] - 1) / dt[m]; y[m] -= x * x + x + x + 1
    return y

def adsr(dur, a, d, s, r):
    n = int((dur + r) * SR); t = ts(n)
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    ig = min(int(dur * SR), n - 1); v = e[ig]
    return np.where(t < dur, e, v * np.exp(-(t - dur) / (r / 4.6)))

def make_ir(dur, rt60, predelay=.02, damp=3500, seed=1):
    n = int(dur * SR); t = ts(n); r = np.random.default_rng(seed); out = []
    for c in range(2):
        x = r.standard_normal(n) * np.exp(-6.9 * t / rt60); w = np.clip(t / (rt60 * .45), 0, 1)
        x = x * (1 - w) * .6 + lp(x, damp, 1) * w; out.append(np.concatenate([np.zeros(int(predelay * SR)), x]))
    ir = np.stack(out, 1); return ir / np.sqrt((ir ** 2).sum(0).mean())
IR_HALL = make_ir(2.4, 1.7, .024, 3800, 11); IR_PLATE = make_ir(1.0, .85, .006, 6500, 12)

# ——— instruments ———
def epiano(m, dur, vel=.7):
    f = mtof(m); n = int((dur + .22) * SR); t = ts(n)
    rel = np.where(t < dur, 1.0, np.exp(-(t - dur) / .06)); amp = np.exp(-t / (1.2 * (262 / f) ** .5 + .35)) * rel * np.minimum(1, t / .0015)
    I1 = vel * 1.5 * np.exp(-t / .5) + .3 * vel; ph = 2 * np.pi * f * t; ph2 = 2 * np.pi * f * 1.0015 * t
    body = .62 * np.sin(ph + I1 * np.sin(ph)) + .38 * np.sin(ph2 + .7 * I1 * np.sin(ph2))
    tine = np.sin(ph + 2.2 * vel * np.exp(-t / .016) * np.sin(14 * ph)) * np.exp(-t / .11) * .3 * vel * rel
    return (body * amp + tine) * vel

def bass(m, dur, vel=.8, kind='T'):
    f0 = mtof(m); n = int((dur + .025) * SR); t = ts(n)
    base_tau, kk, tilt, drop, click = dict(T=(1.1, .30, 1.0, .03, .5), P=(.8, .12, .8, .045, .9), D=(.045, .9, 1.5, 0, .7))[kind]
    ph = 2 * np.pi * np.cumsum(f0 * (1 + drop * np.exp(-t / .009))) / SR
    y = np.zeros(n)
    for k in range(1, int(min(40, 9000 / f0)) + 1): y += np.sin(k * ph + .37 * k) / k ** tilt * np.exp(-t / (base_tau / (1 + kk * k ** 1.15)))
    y /= 2.2; cl = hp(noise(n), 2500) * np.exp(-t / .0022) * click
    env = np.minimum(1, t / .0012) * np.where(t < dur, 1, np.exp(-(t - dur) / .01))
    return np.tanh(1.5 * (y + cl) * env) * vel

def kick(vel=1.0):
    n = int(.42 * SR); t = ts(n); f = 50 + 85 * np.exp(-t / .028) + 380 * np.exp(-t / .0025)
    return np.tanh(1.4 * (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .15) + hp(noise(n), 3000) * np.exp(-t / .004) * .22)) * vel

def _gate(n, hold, fall=.018): t = ts(n); return np.where(t < hold, 1.0, np.clip(1 - (t - hold) / fall, 0, 1))
def snare(vel=1.0, gate=.26):
    n = int(.6 * SR); t = ts(n)
    dry = np.sin(2 * np.pi * np.cumsum(190 * (1 + .12 * np.exp(-t / .01))) / SR) * np.exp(-t / .05) * .6 + np.sin(2 * np.pi * 335 * t) * np.exp(-t / .03) * .3 \
        + bp(noise(n), 1200, 9000) * np.exp(-t / .1) * .9 + hp(noise(n), 5500) * np.exp(-t / .03) * .3
    wet = np.stack([fftconvolve(dry, IR_PLATE[:, c])[:n] for c in range(2)], 1)
    return (dry[:, None] * .8 + wet * 1.1 * _gate(n, gate)[:, None]) * vel

def tom(f, vel=1.0):
    n = int(.55 * SR); t = ts(n)
    dry = np.sin(2 * np.pi * np.cumsum(f * (1 + .6 * np.exp(-t / .018))) / SR) * np.exp(-t / .22) + bp(noise(n), 300, 4000) * np.exp(-t / .03) * .3
    wet = np.stack([fftconvolve(dry, IR_PLATE[:, c])[:n] for c in range(2)], 1)
    return (dry[:, None] * .9 + wet * .9 * _gate(n, .24)[:, None]) * vel

HAT_F = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0]) * 2.1
def hat(vel=1.0, open_=False):
    n = int((.5 if open_ else .09) * SR); t = ts(n)
    x = sum(np.sign(np.sin(2 * np.pi * f * t + i)) for i, f in enumerate(HAT_F)) / 6
    return hp(bp(x, 6000, 16000) + hp(noise(n), 8000) * .5, 6000) * np.exp(-t / (.13 if open_ else .017)) * vel

def crash(vel=1.0, dur=2.6):
    n = int(dur * SR); t = ts(n)
    out = [(hp(noise(n), 3500) + .5 * bp(sum(np.sign(np.sin(2 * np.pi * f * 1.37 * t + c)) for f in HAT_F), 3000, 12000)) * np.exp(-t / 1.1) * np.minimum(1, t / .002) for c in range(2)]
    return np.stack(out, 1) * vel * .5

def brass(m, dur, vel=.8, bright=1.0, att=.012, bend=0.0):
    """synth brass: 3 detuned saws + scoop; filter envelope = crossfade between a dark and a bright low-pass copy"""
    f = mtof(m); rel = .14; n = int((dur + rel) * SR); t = ts(n)
    scoop = 2 ** ((-.3 * np.exp(-t / .035) + bend * np.clip(t / max(dur, .01), 0, 1)) / 12)
    vib = 1 + .0035 * np.sin(2 * np.pi * 5.3 * t) * np.clip((t - .35) / .3, 0, 1)
    y = sum(saw(f * 2 ** (d / 1200) * scoop * vib, rng.random()) for d in (-8, 0, 7)) / 3
    fe = np.where(t < att + .03, np.minimum(1, t / (att + .03)), .5 + .5 * np.exp(-(t - att - .03) / .25))
    fe = np.where(t < dur, fe, fe[min(int(dur * SR), n - 1)] * np.exp(-(t - dur) / .05))
    dark = lp(y, f * 1.6, 2); brt = lp(y, f * 1.3 + (1200 + 5.5 * f) * bright * (.35 + .65 * vel), 2)
    return (dark * (1 - fe) + brt * fe) * adsr(dur, att, .3, .78, rel)[:n] * vel

def pad(m, dur, vel=.5):
    f = mtof(m); n = int((dur + .9) * SR); t = ts(n)
    y = sum(saw(f * 2 ** (d / 1200) * (1 + .0015 * np.sin(2 * np.pi * .31 * t + d)), rng.random()) for d in (-12, -4, 4, 12)) / 4
    return lp(y, 2400, 2) * adsr(dur, .45, .6, .85, .9)[:n] * vel

def gtr(m, dur, vel=.7, mute=True):
    """Karplus-Strong via an IIR comb (lfilter): pick-noise excitation, damped for muted chanks"""
    f = mtof(m); P = int(round(SR / f - .5)); L = int((dur + .06) * SR)
    exc = np.zeros(L); exc[:P] = lp(noise(P), 2500 + 3500 * vel, 1) * vel
    damp, b = (.975, .15) if mute else (.9965, .35)
    a = np.zeros(P + 2); a[0] = 1; a[P] = -damp * (b + (1 - b) * .5); a[P + 1] = -damp * (1 - b) * .5
    y = lfilter([1.0], a, exc); t = ts(L)
    if mute: y = lp(y, 2200, 1)
    return y * np.where(t < dur, 1, np.exp(-(t - dur) / .012))

def bell(m, dur=2.8, vel=.5):
    f = mtof(m); n = int(dur * SR); t = ts(n); I = 2.6 * vel * np.exp(-t / .3) + .25
    return (np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * 3.5 * f * t)) * np.exp(-t / .95) + .25 * np.sin(2 * np.pi * 2.001 * f * t) * np.exp(-t / .4)) * np.minimum(1, t / .002) * vel

def pluck(m, dur, vel=.6, cut=2600):
    """analog arp: saw + square-ish, fast filter decay"""
    f = mtof(m); n = int((dur + .05) * SR); t = ts(n)
    y = saw(np.full(n, f), rng.random()) * .7 + np.sign(np.sin(2 * np.pi * f * 1.002 * t)) * .3
    a = lp(y, cut, 2) * np.exp(-t / .07) + lp(y, 700, 2) * np.exp(-t / .2) * .5
    return a * np.minimum(1, t / .002) * np.where(t < dur, 1, np.exp(-(t - dur) / .01)) * vel

# ——— buses ———
STEMS = ['drums', 'bass', 'keys', 'guitar', 'pad', 'brass', 'arp', 'fx']
BUS = {k: np.zeros((N, 2)) for k in STEMS}; SEND = {k: np.zeros(N) for k in STEMS}
SEND_AMT = dict(drums=.05, bass=0, keys=.22, guitar=.1, pad=.35, brass=.2, arp=.25, fx=.45)
def place(bus, sig, t, gain=1.0, pan=0.0):
    s = int(round(t * SR))
    if s >= N: return
    sig = np.asarray(sig); st = sig if sig.ndim == 2 else np.stack([sig * np.cos((pan + 1) * np.pi / 4) * 1.414, sig * np.sin((pan + 1) * np.pi / 4) * 1.414], 1)
    if s < 0: st = st[-s:]; s = 0
    e = min(N, s + len(st)); BUS[bus][s:e] += st[:e - s] * gain; SEND[bus][s:e] += st[:e - s].mean(1) * gain * SEND_AMT[bus]
def hum(ms=3.0): return rng.normal(0, ms / 1000)

# ——— harmony (A minor / C major) ———
Q = {'m9': [0, 3, 7, 10, 14], 'M9': [0, 4, 7, 11, 14], '13': [0, 4, 10, 14, 21], 'm7': [0, 3, 7, 10], '7#9': [0, 4, 10, 15], 'M7': [0, 4, 7, 11], '6': [0, 4, 7, 9]}
ROOT = dict(C=48, D=50, E=52, F=53, G=55, A=57, Bb=58)
def chord(r, q, center=62):
    notes = [ROOT[r] + i for i in Q[q][1:]]
    return sorted(((n - center + 6) % 12) + center - 6 for n in notes)
# chord per half-second slot → (root, quality)
def CH(t):
    if t < 4: return ('A', 'm9')
    if t < 6: return ('F', 'M9')
    if t < 8: return ('G', '6')
    if t < 10: return ('F', 'M9') if t < 9 else ('G', '13')
    if t < 16: return [('A', 'm9'), ('F', 'M9'), ('G', '13')][min(2, int((t - 10) // 2))]
    if t < 19: return ('E', '7#9')
    if t < 22: return ('D', 'm9') if t < 20.5 else ('E', '7#9')
    if t < 27: return [('A', 'm9'), ('F', 'M9')][int((t - 22) // 2) % 2]
    if t < 30: return ('F', 'M9') if t < 28 else ('G', '13')
    return ('C', 'M9')
def bass_root(r): return 28 + (ROOT[r] - 40) % 12   # E1..D#2

# ——— arrangement ———
SN = [snare(1, .26) for _ in range(3)]; KK = kick(1)
def drums(t0, t1, style, dyn=1.0):
    s = 0
    for k in range(int(round((t1 - t0) / (BEAT / 4)))):
        t = t0 + k * BEAT / 4; b = k % 16
        if style == 'four':
            if b % 4 == 0: place('drums', KK, t + hum(), .9 * dyn)
            if b in (4, 12): place('drums', SN[s % 3], t + hum(), .75 * dyn); s += 1
            place('drums', hat(.6 if b % 2 == 0 else .35), t + hum(2), .35 * dyn, .2)
        elif style == 'funk':
            if b in (0, 6, 10): place('drums', KK, t + hum(), .95 * dyn)
            if b in (4, 12): place('drums', SN[s % 3], t + hum(), .85 * dyn); s += 1
            place('drums', hat(.7 if b % 2 == 0 else .4, open_=(b == 14)), t + hum(2), .38 * dyn, .2)
        elif style == 'half':
            if b in (0, 3): place('drums', KK, t + hum(), 1.0 * dyn)
            if b == 8: place('drums', SN[s % 3], t + hum(), .95 * dyn); s += 1
            if b % 2 == 0: place('drums', hat(.6 if b % 4 == 0 else .35), t + hum(2), .34 * dyn, .2)
        elif style == 'hats':
            place('drums', hat(.5 if b % 2 == 0 else .3), t + hum(2), .3 * dyn, .2)

def bassline(t0, t1, pat, dyn=1.0):
    # pat over one bar in 16ths: (step, kind, interval)
    for bt in np.arange(t0, t1 - 1e-6, BAR):
        for st, kind, iv, ln in pat:
            t = bt + st * BEAT / 4
            if t >= t1: continue
            r, q = CH(t); m = bass_root(r) + iv
            place('bass', bass(m, ln * BEAT / 4 * .9, .8 * dyn, kind), t + hum(), .9, 0)
B_FUNK = [(0, 'T', 0, 3), (3, 'D', 0, 1), (4, 'P', 12, 1), (6, 'T', 0, 2), (8, 'T', 7, 2), (10, 'P', 12, 1), (11, 'D', 0, 1), (12, 'T', 0, 2), (14, 'T', 10, 1), (15, 'P', 12, 1)]
B_HALF = [(0, 'T', 0, 5), (6, 'P', 12, 1), (7, 'D', 0, 1), (8, 'T', 0, 3), (11, 'T', 3, 1), (12, 'T', 5, 2), (14, 'P', 12, 1), (15, 'T', 7, 1)]
B_LIGHT = [(0, 'T', 0, 6), (8, 'T', 7, 4), (12, 'T', 0, 3)]

def keys(t0, t1, step=BAR / 2, dyn=1.0, center=64):
    for t in np.arange(t0, t1 - 1e-6, step):
        r, q = CH(t + .01)
        for k, m in enumerate(chord(r, q, center)): place('keys', epiano(m, step * .9, .5 * dyn), t + k * .008 + hum(), .5, (k - 2) * .15)
def padline(t0, t1, dyn=1.0, center=60):
    cur = None; st = t0
    for t in list(np.arange(t0, t1, .5)) + [t1]:
        c = CH(min(t, t1 - .01)) if t < t1 else None
        if c != cur or t >= t1:
            if cur: [place('pad', pad(m, t - st, .3 * dyn), st, .45, (k - 2) * .3) for k, m in enumerate(chord(*cur, center))]
            cur, st = c, t
def chanks(t0, t1, pat='x.xX..x.x.Xx..x.', dyn=1.0):
    for bt in np.arange(t0, t1 - 1e-6, BAR):
        for k, ch in enumerate(pat):
            t = bt + k * BEAT / 4
            if ch == '.' or t >= t1: continue
            r, q = CH(t)
            for j, m in enumerate(chord(r, q, 66)[:3]): place('guitar', gtr(m, .08, .9 if ch == 'X' else .6), t + j * .006 + hum(), .45 * dyn, .35)
def stab(t, dur, center=70, vel=.9, dyn=1.0, bend=0.0):
    r, q = CH(t + .01)
    for k, m in enumerate(chord(r, q, center)[:4]): place('brass', brass(m, dur, vel, bend=bend), t + hum(), .32 * dyn, (k - 1.5) * .25)

def arp(t0, t1, rate_fn, dyn=1.0):
    """16th-ish arpeggio whose density follows the wheel speed: rate_fn(t) → notes per second"""
    t = t0; k = 0
    while t < t1:
        r, q = CH(t); ns = chord(r, q, 72); m = ns[k % len(ns)] + (12 if (k // len(ns)) % 2 else 0)
        place('arp', pluck(m, .12, .55, 3200), t, .35 * dyn, -.3 if k % 2 else .3)
        t += 1 / max(2.0, rate_fn(t)); k += 1

def wheel_rate(t):   # notes/s: fast while both wheels spin, slowing with them (cubic ease-out)
    u1 = np.clip((t - 1.5) / 3.5, 0, 1); u2 = np.clip((t - 1.5) / 5.0, 0, 1)
    sp = max(3 * (1 - u1) ** 2, 3 * (1 - u2) ** 2)
    return 4 + 10 * min(1, sp / 3)

# 0–1.5: pad + bell
padline(0, 6.5, .9)
for k, m in enumerate([81, 84, 88]): place('keys', bell(m, 2.4, .35), .5 + k * .12, .5, -.3 + k * .3)
# 1.5–6.5 wheel
arp(1.5, 6.4, wheel_rate)
drums(2.0, 6.5, 'hats', .9); [place('drums', KK, t, .7) for t in np.arange(2.0, 6.5, BEAT)]
bassline(2.0, 6.5, B_LIGHT, .7)
stab(5.0, .45, 69, 1.0, 1.1); place('drums', crash(.6, 1.6), 5.0, .5)
stab(6.5, .9, 72, 1.0, 1.2); place('drums', crash(.7, 2.0), 6.5, .55)
# 6.5–10 waiting groove
keys(6.5, 10, BAR / 4, .8); bassline(6.5, 10, B_LIGHT, .8); drums(6.5, 9.5, 'four', .7); padline(6.5, 10, .6)
for k, f in enumerate([220, 180, 150, 120]): place('drums', tom(f, .8), 9.5 + k * BEAT / 4, .6, -.4 + k * .25)
# 10–16 chase
drums(10, 16, 'funk', 1.0); bassline(10, 16, B_FUNK, 1.0); chanks(10, 16, dyn=1.0); keys(10, 16, BAR / 2, .7)
place('drums', crash(.8, 2.0), 10.0, .55)
for bt in (10, 12, 14):
    for t, d in [(0, .2), (.75, .2), (1.5, .4)]: stab(bt + t, d, 70, .9, .9)
stab(15.0, .3, 76, 1.0, 1.1)
# 16–18.4 pull back (filtered later in the mix through the 'fx' send)
drums(16, 18.4, 'hats', .7); bassline(16, 18.4, B_LIGHT, .7)
# 19 landing: brass + toms + crash, half-time swagger
stab(19.0, .9, 64, 1.0, 1.3); place('drums', crash(1.0, 3.0), 19.0, .7)
for f in (110, 90): place('drums', tom(f, 1.0), 19.0, .9)
drums(19.5, 22, 'half', 1.0); bassline(19.5, 22, B_HALF, 1.0); chanks(19.5, 22, 'X...X...x.X.....', .8)
stab(21.5, .35, 68, .9, .9)
# 22–27 under dialogue
drums(22, 27, 'half', .75); bassline(22, 27, B_HALF, .8); keys(22, 27, BAR / 2, .6); padline(22, 27, .5)
stab(25.6, .6, 66, .9, .9, bend=-7)   # kid flees: brass slides down
# 27–29.6 brighter
drums(27, 29.6, 'four', .8); bassline(27, 29.6, B_LIGHT, .9); keys(27, 29.6, BAR / 4, .7); padline(27, 29.6, .7, 64)
for k, m in enumerate([84, 88, 91, 96]): place('keys', bell(m, 1.6, .3), 28.05 + k * .08, .45, -.3 + k * .2)
# 30–35 "còn tiếp"
stab(30.0, 1.2, 72, 1.0, 1.3); place('drums', crash(.8, 3.0), 30.0, .55); place('drums', KK, 30.0, .9)
padline(30.0, 34.0, .9, 64)
for k, m in enumerate([72, 76, 79, 83, 86]): place('keys', bell(m, 3.0, .35), 30.1 + k * .14, .5, -.4 + k * .2)

# ——— silences + mixdown ———
mix = sum(BUS[k] for k in STEMS)
send = sum(SEND[k] for k in STEMS)
rev = np.stack([fftconvolve(send, IR_HALL[:, c])[:N] for c in range(2)], 1) * .35
mix = mix + rev
tt = ts(N)
gain = np.ones(N)
def ramp(a, b, va, vb):
    m = (tt >= a) & (tt < b); gain[m] = va + (vb - va) * (tt[m] - a) / (b - a)
ramp(16.0, 18.3, 1.0, .45); ramp(18.3, 18.4, .45, 0); gain[(tt >= 18.4) & (tt < 19.0 - .002)] = 0
ramp(29.45, 29.6, 1.0, 0); gain[(tt >= 29.6) & (tt < 30.0 - .002)] = 0
ramp(33.6, 35.0, 1.0, 0)
mix *= gain[:, None]
# low-pass the 16–18.4 pull-back (telephone-thin, tension)
seg = (tt >= 16.0) & (tt < 18.4); lpm = np.stack([lp(mix[:, c], 900, 2) for c in range(2)], 1); w = np.clip((tt - 16.0) / .8, 0, 1)[:, None] * seg[:, None]
mix = mix * (1 - w) + lpm * w
mix /= np.abs(mix).max() / .9
os.makedirs(os.path.join(HERE, 'stems'), exist_ok=True)
sf.write(os.path.join(HERE, 'score.wav'), mix.astype(np.float32), SR)
print('score.wav', mix.shape[0] / SR, 's')
