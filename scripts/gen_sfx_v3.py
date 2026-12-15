#!/usr/bin/env python3
"""
Procedural SFX synthesizer for 《高铁地标时代》 V2-总 (sfx_gen_v3).
Pure Python stdlib (wave, math, random, struct, os), 48 kHz / 16-bit mono WAV.
Each clip has a 10ms tail fade-out and is peak-normalized to -3 dBFS.
Prints 25fps peak_frame and total_frames for v2Choreography.ts.
"""
from __future__ import annotations

import math
import os
import random
import struct
import wave

SR = 48000
FPS = 25.0
TARGET_PEAK = 10 ** (-3.0 / 20.0)  # -3 dBFS (~0.7079)
OUT_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "public",
    "assets",
    "audio",
    "sfx_gen_v3",
)


def clamp(x: float, lo: float = -1.0, hi: float = 1.0) -> float:
    return lo if x < lo else (hi if x > hi else x)


def svf_bandpass(noise: list[float], freqs: list[float], q: float = 2.2) -> list[float]:
    """Time-varying state-variable bandpass filter for organic air/whoosh sweeps."""
    out = [0.0] * len(noise)
    ic1eq = 0.0
    ic2eq = 0.0
    k = 1.0 / max(0.4, q)
    for i, x in enumerate(noise):
        fc = clamp(freqs[i], 40.0, SR * 0.42)
        g = math.tan(math.pi * fc / SR)
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x - ic2eq
        v1 = a1 * ic1eq + a2 * v3
        v2 = ic2eq + a2 * ic1eq + a3 * v3
        ic1eq = 2.0 * v1 - ic1eq
        ic2eq = 2.0 * v2 - ic2eq
        out[i] = v1
    return out


def svf_lowpass(sig: list[float], freqs: list[float], q: float = 0.9) -> list[float]:
    """Time-varying state-variable lowpass filter."""
    out = [0.0] * len(sig)
    ic1eq = 0.0
    ic2eq = 0.0
    k = 1.0 / max(0.4, q)
    for i, x in enumerate(sig):
        fc = clamp(freqs[i], 30.0, SR * 0.44)
        g = math.tan(math.pi * fc / SR)
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x - ic2eq
        v1 = a1 * ic1eq + a2 * v3
        v2 = ic2eq + a2 * ic1eq + a3 * v3
        ic1eq = 2.0 * v1 - ic1eq
        ic2eq = 2.0 * v2 - ic2eq
        out[i] = v2
    return out


def finalize(samples: list[float]) -> list[float]:
    n = len(samples)
    fade_len = min(n, int(0.010 * SR))  # 10ms tail fade-out
    head_len = min(n, int(0.002 * SR))  # 2ms anti-click lead-in
    out = list(samples)
    for i in range(head_len):
        out[i] *= i / head_len
    for i in range(fade_len):
        out[n - 1 - i] *= i / fade_len
    peak = max((abs(s) for s in out), default=0.0)
    if peak > 1e-9:
        scale = TARGET_PEAK / peak
        out = [clamp(s * scale, -0.98, 0.98) for s in out]
    return out


def write_wav(name: str, samples: list[float]) -> tuple[float, int]:
    final = finalize(samples)
    path = os.path.join(OUT_DIR, f"{name}.wav")
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        pcm = bytearray(len(final) * 2)
        for i, s in enumerate(final):
            struct.pack_into("<h", pcm, i * 2, int(round(s * 32767.0)))
        wf.writeframes(pcm)

    # Compute energy-smoothed peak time at 25fps
    win = int(0.008 * SR)  # 8ms RMS window
    best_e = -1.0
    best_idx = 0
    acc = sum(final[j] * final[j] for j in range(min(win, len(final))))
    best_e = acc
    for i in range(1, len(final) - win):
        acc += final[i + win] * final[i + win] - final[i - 1] * final[i - 1]
        if acc > best_e:
            best_e = acc
            best_idx = i + win // 2
    peak_frame = round((best_idx / SR) * FPS, 1)
    total_frames = max(1, round((len(final) / SR) * FPS))
    return peak_frame, total_frames


def synth_card_whoosh(rng: random.Random) -> list[float]:
    dur = 0.45
    n = int(dur * SR)
    peak_t = 0.28
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    freqs = [280.0 + 1900.0 * math.sin(math.pi * min(1.0, (i / SR) / 0.42)) ** 1.4 for i in range(n)]
    bp = svf_bandpass(noise, freqs, q=1.8)
    out = []
    for i in range(n):
        t = i / SR
        if t < peak_t:
            env = (t / peak_t) ** 2.1
        else:
            env = math.exp(-((t - peak_t) / 0.065) ** 1.6)
        # Subtle warm air core
        body = math.sin(2 * math.pi * (140.0 + 110.0 * (t / dur)) * t) * 0.12
        out.append((bp[i] * 1.4 + body) * env)
    return out


def synth_card_land(rng: random.Random) -> list[float]:
    dur = 0.15
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    paper = svf_bandpass(noise, [1400.0 - 700.0 * (i / n) for i in range(n)], q=1.3)
    out = []
    for i in range(n):
        t = i / SR
        thud = math.sin(2 * math.pi * (165.0 * math.exp(-t * 28.0) + 75.0) * t) * math.exp(-t * 34.0)
        tap = paper[i] * math.exp(-t * 48.0)
        out.append(thud * 0.65 + tap * 0.55)
    return out


def synth_pop(rng: random.Random) -> list[float]:
    dur = 0.12
    n = int(dur * SR)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        f = 580.0 * math.exp(-t * 24.0) + 190.0
        phase += 2 * math.pi * f / SR
        env = (1.0 - math.exp(-t * 420.0)) * math.exp(-t * 36.0)
        out.append(math.sin(phase) * env + 0.18 * math.sin(2 * phase) * math.exp(-t * 55.0))
    return out


def synth_pluck(freq: float, rng: random.Random) -> list[float]:
    dur = 0.38
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    mallet = svf_bandpass(noise, [freq * 2.4] * n, q=2.5)
    out = []
    for i in range(n):
        t = i / SR
        # Marimba-like fundamental + 4th harmonic (2 octaves) + gentle 2nd harmonic
        f1 = math.sin(2 * math.pi * freq * t) * math.exp(-t * 10.5)
        f2 = 0.22 * math.sin(2 * math.pi * (freq * 2.0) * t) * math.exp(-t * 18.0)
        f4 = 0.16 * math.sin(2 * math.pi * (freq * 3.98) * t) * math.exp(-t * 34.0)
        strike = mallet[i] * math.exp(-t * 140.0) * 0.35
        out.append((f1 + f2 + f4) * (1.0 - math.exp(-t * 600.0)) + strike)
    return out


def synth_chime2(rng: random.Random) -> list[float]:
    dur = 0.68
    n = int(dur * SR)
    out = [0.0] * n
    notes = [(0.0, 783.99), (0.14, 1046.50)]  # G5 -> C6 two-note station chime
    for start_t, freq in notes:
        s_idx = int(start_t * SR)
        for i in range(s_idx, n):
            lt = (i - s_idx) / SR
            env = (1.0 - math.exp(-lt * 450.0)) * math.exp(-lt * 6.8)
            sig = (
                math.sin(2 * math.pi * freq * lt)
                + 0.25 * math.sin(2 * math.pi * freq * 2.0 * lt) * math.exp(-lt * 8.0)
                + 0.08 * math.sin(2 * math.pi * freq * 3.0 * lt) * math.exp(-lt * 16.0)
            )
            out[i] += sig * env * 0.65
    return out


def synth_zoom_in(rng: random.Random) -> list[float]:
    dur = 1.0
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    freqs = [220.0 + 1850.0 * ((i / n) ** 1.7) for i in range(n)]
    bp = svf_bandpass(noise, freqs, q=2.1)
    out = []
    for i in range(n):
        u = i / n
        env = math.sin(math.pi * u) ** 1.15 * (0.45 + 0.55 * u)
        if u > 0.80:
            env *= max(0.0, (1.0 - u) / 0.20)
        out.append(bp[i] * env)
    return out


def synth_zoom_out(rng: random.Random) -> list[float]:
    dur = 2.6
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    freqs = [1650.0 * math.exp(-1.75 * (i / n)) + 160.0 for i in range(n)]
    bp = svf_bandpass(noise, freqs, q=1.7)
    out = []
    for i in range(n):
        u = i / n
        # Smooth swell near 0.25..0.55 then long warm tail
        attack = min(1.0, u / 0.18)
        decay = math.exp(-max(0.0, u - 0.18) * 2.1)
        tail = 1.0 if u < 0.88 else max(0.0, (1.0 - u) / 0.12)
        warm = math.sin(2 * math.pi * (110.0 - 45.0 * u) * (i / SR)) * 0.10
        out.append((bp[i] + warm) * attack * decay * tail)
    return out


def synth_thump(rng: random.Random) -> list[float]:
    dur = 0.30
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    lo = svf_lowpass(noise, [320.0] * n, q=1.0)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        f = 135.0 * math.exp(-t * 20.0) + 46.0
        phase += 2 * math.pi * f / SR
        env = (1.0 - math.exp(-t * 350.0)) * math.exp(-t * 14.0)
        out.append(math.sin(phase) * env + lo[i] * math.exp(-t * 28.0) * 0.35)
    return out


def synth_cat_jump(rng: random.Random) -> list[float]:
    dur = 0.35
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    freqs = [350.0 + 2200.0 * ((i / n) ** 1.3) for i in range(n)]
    bp = svf_bandpass(noise, freqs, q=2.0)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        u = i / n
        f = 240.0 + 460.0 * (u ** 1.2)
        phase += 2 * math.pi * f / SR
        env = math.sin(math.pi * u) ** 0.9
        out.append(bp[i] * env * 0.7 + math.sin(phase) * env * 0.32)
    return out


def synth_cat_land(rng: random.Random) -> list[float]:
    dur = 0.22
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    soft = svf_lowpass(noise, [480.0 - 280.0 * (i / n) for i in range(n)], q=0.9)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        f = 155.0 * math.exp(-t * 22.0) + 58.0
        phase += 2 * math.pi * f / SR
        env = (1.0 - math.exp(-t * 260.0)) * math.exp(-t * 19.0)
        out.append(math.sin(phase) * env * 0.75 + soft[i] * math.exp(-t * 24.0) * 0.45)
    return out


def synth_scrape(rng: random.Random) -> list[float]:
    dur = 1.80
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    freqs = [
        240.0 + 90.0 * math.sin(2 * math.pi * 3.4 * (i / SR)) + 50.0 * math.sin(2 * math.pi * 7.8 * (i / SR))
        for i in range(n)
    ]
    bp = svf_bandpass(noise, freqs, q=2.6)
    grit = svf_bandpass(noise, [680.0 + 180.0 * math.sin(2 * math.pi * 4.5 * (i / SR)) for i in range(n)], q=3.0)
    out = []
    for i in range(n):
        t = i / SR
        u = i / n
        wobble = 0.65 + 0.35 * math.sin(2 * math.pi * 4.2 * t + 0.5 * math.sin(2 * math.pi * 1.1 * t))
        env = min(1.0, u / 0.08) * (1.0 if u < 0.82 else max(0.0, (1.0 - u) / 0.18))
        rumble = math.sin(2 * math.pi * (68.0 + 14.0 * math.sin(2 * math.pi * 3.0 * t)) * t) * 0.18
        out.append((bp[i] * 1.1 + grit[i] * 0.32 + rumble) * wobble * env)
    return out


def synth_sparkle(rng: random.Random) -> list[float]:
    dur = 0.60
    n = int(dur * SR)
    out = [0.0] * n
    partials = [
        (0.00, 1567.98),
        (0.05, 2093.00),
        (0.11, 2637.02),
        (0.18, 3135.96),
        (0.26, 2349.32),
        (0.34, 3520.00),
    ]
    for st, freq in partials:
        s_idx = int(st * SR)
        for i in range(s_idx, n):
            lt = (i - s_idx) / SR
            env = (1.0 - math.exp(-lt * 600.0)) * math.exp(-lt * 13.0)
            fm = math.sin(2 * math.pi * 38.0 * lt) * 0.4
            out[i] += math.sin(2 * math.pi * freq * lt + fm) * env * 0.35
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    zaps = svf_bandpass(noise, [3800.0] * n, q=2.5)
    for i in range(n):
        t = i / SR
        burst = 1.0 if (i % 960) < 180 else 0.25
        out[i] += zaps[i] * burst * math.exp(-t * 5.2) * 0.35
    return out


def synth_stamp(rng: random.Random) -> list[float]:
    dur = 0.22
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    snap = svf_bandpass(noise, [1100.0] * n, q=1.4)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        f = 190.0 * math.exp(-t * 32.0) + 52.0
        phase += 2 * math.pi * f / SR
        thump = math.sin(phase) * math.exp(-t * 22.0)
        paper_hit = snap[i] * math.exp(-t * 55.0)
        out.append(thump * 0.8 + paper_hit * 0.5)
    return out


def synth_tick_soft(rng: random.Random) -> list[float]:
    dur = 0.08
    n = int(dur * SR)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    wood = svf_bandpass(noise, [1600.0] * n, q=3.2)
    out = []
    for i in range(n):
        t = i / SR
        tone = math.sin(2 * math.pi * 920.0 * t) * math.exp(-t * 85.0)
        out.append(tone * 0.65 + wood[i] * math.exp(-t * 110.0) * 0.45)
    return out


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    rng = random.Random(20261202)

    specs: list[tuple[str, list[float]]] = [
        ("card_whoosh", synth_card_whoosh(rng)),
        ("card_land", synth_card_land(rng)),
        ("pop", synth_pop(rng)),
        ("pluck_1", synth_pluck(523.25, rng)),   # C5
        ("pluck_2", synth_pluck(659.25, rng)),   # E5
        ("pluck_3", synth_pluck(783.99, rng)),   # G5
        ("pluck_4", synth_pluck(1046.50, rng)),  # C6
        ("pluck_5", synth_pluck(1318.51, rng)),  # E6
        ("chime2", synth_chime2(rng)),
        ("zoom_in", synth_zoom_in(rng)),
        ("zoom_out", synth_zoom_out(rng)),
        ("thump", synth_thump(rng)),
        ("cat_jump", synth_cat_jump(rng)),
        ("cat_land", synth_cat_land(rng)),
        ("scrape", synth_scrape(rng)),
        ("sparkle", synth_sparkle(rng)),
        ("stamp", synth_stamp(rng)),
        ("tick_soft", synth_tick_soft(rng)),
    ]

    print(f"Generated in {OUT_DIR}:")
    for name, sig in specs:
        peak_f, total_f = write_wav(name, sig)
        print(f"  {name:14s} peak_frame={peak_f:5.1f}  total_frames={total_f:3d}")


if __name__ == "__main__":
    main()
