"""Whisper nghe lại từng câu TRONG BẢN HOÀ ÂM (bước Tự kiểm tra). Chạy bằng Python của VoiceStudio:
    voicestudio/.venv-test/bin/python khuon/voice/nghe-mix.py <thư mục phim>
Hai bẫy đã gặp (10/12/2026): (1) faster-whisper nhận mảng số phải là 16 kHz mono; đưa out/mix.wav 48 kHz vào thẳng là nó
bịa câu ("Hãy subscribe…"), nên ở đây đổi tần số trước. (2) Cắt sát đầu câu làm Whisper mất phụ âm đầu ("Thái" → "Hãy");
cửa sổ bắt đầu 0,5 s trước câu. Nghe sai trong mix mà file voice/<id>.wav nghe đúng thì mới là nhạc / tiếng động lấp giọng."""
import sys, os, json
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel

F = os.path.abspath(sys.argv[1])
x, sr = sf.read(os.path.join(F, 'out', 'mix.wav'), dtype='float32')
if x.ndim > 1: x = x.mean(1)
if sr != 16000:
    n = int(len(x) * 16000 / sr); x = np.interp(np.arange(n) * sr / 16000, np.arange(len(x)), x).astype('float32'); sr = 16000
ev = json.load(open(os.path.join(F, 'events.json'))); ev = ev['ev'] if isinstance(ev, dict) else ev
dur = json.load(open(os.path.join(F, 'voice', 'dur.json')))
vo = {v['id']: v['text'] for v in json.load(open(os.path.join(F, 'out', 'vo.json')))}
m = WhisperModel('small', compute_type='int8')
for e in ev:
    if e['type'] != 'voice': continue
    a, b = int(max(0, e['t'] - .5) * sr), int((e['t'] + dur.get(e['id'], 2) + .3) * sr)
    segs, _ = m.transcribe(x[a:b], language='vi', condition_on_previous_text=False)
    print(f"{e['id']:4} {e['t']:6.2f}  viết: {vo.get(e['id'], '?')}\n{'':12}nghe: {' '.join(s.text.strip() for s in segs)}")
