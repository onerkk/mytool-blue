#!/usr/bin/env python3
"""把 Freesound 的 CC0 實錄（試聽檔）剪成本站的音效與環境音。

用法：python3 tools/audio/build.py <試聽檔資料夾>
      資料夾裡放 <freesound 編號>.mp3；編號、作者、用途見 assets/audio/CREDITS.md。

原則：只用實際錄音；只做剪裁、音量、淡入淡出、濾波、降背景噪音、把兩段實錄疊在一起；不變調、不變速、不合成。
環境音做成可無縫循環：內容 = 循環末 0.2 秒＋整段循環＋循環首 0.2 秒，播放端從 0.1 秒處開始循環，不受 MP3 編碼補白影響。
"""
import hashlib, json, os, subprocess, sys
import numpy as np

SR = 44100
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'audio')


def load(i, a=0.0, b=None, ch=2):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(a)] + (['-t', str(b - a)] if b else []) + ['-i', f'{SRC}/{i}.mp3', '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, ch)
    return x.astype(np.float64)


def fft_filter(x, lo=None, hi=None, order=2):
    """零相位濾波（Butterworth 幅度）。"""
    n = len(x); f = np.fft.rfftfreq(n, 1 / SR); g = np.ones_like(f)
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-6)) ** (2 * order))
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(np.fft.rfft(x, axis=0) * g[:, None], n, axis=0)


def denoise(x, noise, over=1.6, floor=.06):
    """頻譜減法：拿同一段錄音裡、事件發生之前的背景當噪音樣本。"""
    n, h = 1024, 256; w = np.hanning(n + 1)[:-1]
    N = np.sqrt(np.mean([np.abs(np.fft.rfft(noise[i:i + n].mean(1) * w)) ** 2 for i in range(0, len(noise) - n, h)], axis=0))
    y = np.zeros((len(x) + n, x.shape[1])); g = np.zeros(len(x) + n); p = np.pad(x, ((0, n), (0, 0)))
    for i in range(0, len(x), h):
        S = np.fft.rfft(p[i:i + n] * w[:, None], axis=0); m = np.abs(S).mean(1) + 1e-9
        G = np.maximum(floor, 1 - over * N / m)[:, None]
        y[i:i + n] += np.fft.irfft(S * G, n, axis=0) * w[:, None]; g[i:i + n] += w ** 2
    return y[:len(x)] / np.maximum(g[:len(x)], .3)[:, None]


def fade(x, a=.006, b=.03):
    x = x.copy(); n, m = int(a * SR), int(b * SR)
    if n: x[:n] *= np.linspace(0, 1, n)[:, None]
    if m: x[-m:] *= (np.cos(np.linspace(0, np.pi, m)) * .5 + .5)[:, None]
    return x


def peak(x, p=.8): return x * (p / max(1e-9, np.abs(x).max()))
def level(x, r): return x * (r / max(1e-9, np.sqrt((x ** 2).mean())))


def loop(x, cross):
    """尾巴疊進開頭，頭尾相接聽不出接縫；回傳一個循環。"""
    c = int(cross * SR); n = len(x) - c; t = np.linspace(0, np.pi / 2, c)[:, None]; y = x[:n].copy()
    y[:c] = x[:c] * np.sin(t) + x[n:] * np.cos(t); return y


def write(name, x, rate, ar=SR, ch=None):
    x = np.clip(x, -1, 1).astype(np.float32); ch = ch or x.shape[1]; f = os.path.join(OUT, name)
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-ac', str(ch), '-ar', str(ar), '-c:a', 'libmp3lame', '-b:a', rate, '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0', f]
    subprocess.run(cmd, input=x.tobytes(), check=True); b = open(f, 'rb').read()
    return dict(file='assets/audio/' + name, bytes=len(b), sha256=hashlib.sha256(b).hexdigest(), seconds=round(len(x) / SR, 3))


def bed(name, x, cross, rms=.03):
    y = level(loop(x, cross), rms); y *= min(1, .85 / np.abs(y).max()); k = int(.2 * SR); L = len(y) / SR
    r = write(name, np.concatenate([y[-k:], y, y[:k]]), '96k', 32000); r['loop'] = round(L, 4); return r


def fit(x, n): return np.tile(x, (int(np.ceil(n / len(x))), 1))[:n]


def main():
    R = []
    def add(r, src, note): r['from'] = src; r['processing'] = note; R.append(r); print(r['file'], r['seconds'], 's', r['bytes'] // 1024, 'KB', r.get('loop', ''))

    # ── 環境音 ──
    yard = level(fft_filter(load(522299, 60, 95), 180), .03)                       # 庭院夜蟲
    far = lambda n, g: level(fft_filter(fit(loop(yard, 3), n), None, 4200), .03) * g   # 隔著窗聽到的庭院
    add(bed('amb-courtyard.mp3', yard, 3, .026), [522299], '高通 180 Hz、循環接縫')
    add(bed('amb-temple.mp3', fft_filter(load(415385, 12, 54), 70), 3, .034), [415385], '高通 70 Hz、循環接縫')
    bam = level(fft_filter(load(615748, 52, 87), 90), .03); add(bed('amb-bamboo.mp3', bam, 3, .028), [615748], '高通 90 Hz、循環接縫')
    add(bed('amb-night.mp3', fft_filter(load(853993, 292, 327), 90), 3, .028), [853993], '高通 90 Hz、循環接縫')
    wat = level(fft_filter(load(169250, 4, 38), 120), .03); add(bed('amb-garden.mp3', wat + far(len(wat), .35), 3, .026), [169250, 522299], '兩段實錄疊合、循環接縫')
    can = level(fft_filter(load(680475, .3, 20.6), 60), .03); can = loop(can, 2); can = fit(can, len(can) * 2); add(bed('amb-candle.mp3', can * 1 + far(len(can), .4), 2, .02), [680475, 522299], '兩段實錄疊合、循環接縫')
    P = .85476; clk = load(414469, .2, .2 + 12 * P); clk = fft_filter(clk, 160); clk = fit(clk, len(clk) * 3)     # 滴答一對 0.855 秒，取整數對才接得上
    st = level(clk, .03) * .9 + far(len(clk), .45); y = level(st, .018); k = int(.2 * SR); r = write('amb-study.mp3', np.concatenate([y[-k:], y, y[:k]]), '96k', 32000); r['loop'] = round(len(y) / SR, 4); add(r, [414469, 522299], '滴答取整數對循環，和庭院夜蟲疊合')
    tam = level(fft_filter(load(506312, 20, 54), 60, 5200), .03); can2 = fit(can, len(tam)); add(bed('amb-ghat.mp3', tam + level(can2, .03) * .35, 4, .024), [506312, 680475], '兩段實錄疊合、循環接縫')

    # ── 器物 ──
    S = lambda i, a, b, lo=None, hi=None, ch=1: fft_filter(load(i, a, b, ch), lo, hi) if lo or hi else load(i, a, b, ch)
    add(write('knock.mp3', fade(peak(S(610987, .18, 2.0, 60), .85), .003, .35), '96k'), [610987], '剪裁、淡出')
    door = fade(peak(S(191814, 1.35, 6.1, 45), .85), .03, .8); cre = fade(peak(S(456763, .3, 2.35, 90), .30), .05, .3); g = int(.95 * SR); door[g:g + len(cre)] += cre
    add(write('gate.mp3', fade(peak(door, .85), .01, .6), '96k'), [191814, 456763], '兩段實錄疊合（厚木門開啟＋木門樞紐）、淡出')
    add(write('steps.mp3', fade(peak(S(637555, .35, 4.25, 70), .7), .01, .3), '96k'), [637555], '剪裁、淡出')
    add(write('match.mp3', fade(peak(S(423811, 0, 1.4, 120), .7), .002, .45), '96k'), [423811], '剪裁、淡出')
    add(write('lid.mp3', fade(peak(S(844289, .02, 1.7, 90), .6), .004, .3), '96k'), [844289], '剪裁、淡出')
    add(write('bell.mp3', fade(peak(S(131348, .03, 5.6, 70), .8), .002, 2.0), '96k'), [131348], '剪裁、淡出')
    add(write('ghanta.mp3', fade(peak(S(466652, .42, 5.2, 90), .75), .002, 1.8), '96k'), [466652], '剪裁、淡出')
    add(write('mokugyo.mp3', fade(peak(S(607215, 0, .95), .85), .001, .3), '96k'), [607215], '剪裁、淡出')
    # 廟裡真的擲筊：以擲出前半秒的誦經聲當背景樣本做頻譜減法
    for k, (a, b) in enumerate([(103.22, 104.55), (87.79, 88.95), (68.21, 69.35)], 1):
        x = fft_filter(load(415385, a - .75, b, 1), 420, None, 3); c = int(.75 * SR); y = denoise(x[c - int(.02 * SR):], x[:c - int(.04 * SR)], 1.8, .04)
        add(write(f'jiao-{k}.mp3', fade(peak(y, .85), .002, .25), '96k'), [415385], '剪裁、高通 420 Hz、以前段背景做頻譜減法、淡出')
    x = fft_filter(load(149070, 43.0, 47.72, 1), 260, None, 2); q = load(149070, 91.2, 94.5, 1); y = denoise(x, fft_filter(q, 260, None, 2), 1.2, .15); add(write('shake.mp3', fade(peak(y, .85), .05, .15), '96k'), [149070], '剪裁、高通 260 Hz、以搖完後的背景做頻譜減法')
    add(write('stick.mp3', fade(peak(S(841529, 2.98, 3.62, 200), .75), .002, .2), '96k'), [841529], '剪裁、淡出')
    add(write('brush.mp3', fade(peak(S(753281, 4.55, 7.0, 150), .55), .05, .25), '96k'), [753281], '剪裁、淡出')
    add(write('scroll.mp3', fade(peak(S(753282, .5, 3.0, 90), .75), .03, .3), '96k'), [753282], '剪裁、淡出')
    add(write('wheel.mp3', fade(peak(S(715478, 8.0, 11.6, 80), .7), .12, .5), '96k'), [715478], '剪裁、淡入淡出')
    add(write('seal.mp3', fade(peak(S(393061, 4.02, 4.45, 60), .8), .002, .15), '96k'), [393061], '剪裁、淡出')
    add(write('tea.mp3', fade(peak(S(553466, 3.4, 8.2, 110), .5), .25, .9), '96k'), [553466], '剪裁、淡入淡出')
    # 真的廳堂脈衝響應（氣球爆破），讓近距離錄的器物聲像在同一間屋子裡；只取前 1.1 秒並讓尾巴收得快一點
    ir = load(853195, 0, 1.15); t = np.arange(len(ir))[:, None] / SR; ir = fft_filter(ir, 160, 9000) * np.exp(-t * 3.2); add(write('room.mp3', fade(peak(ir, .9), 0, .3), '96k'), [853195], '剪裁、濾波、縮短尾音')
    json.dump(R, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'built.json'), 'w'), ensure_ascii=False, indent=1)
    print('total', sum(r['bytes'] for r in R) // 1024, 'KB')


main()
