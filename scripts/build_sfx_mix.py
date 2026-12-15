#!/usr/bin/env python3
"""
Peak-aligned SFX mixer for 《高铁地标时代》v2.5.
Features:
- Onset/Peak alignment: sfx_start = visual_impact_sec - peak_sec
- Anti-bleed max_lead_sec truncation: caps how early before visual_impact_sec a clip may begin
  (eliminates next-scene SFX bleeding 1-2s early into previous scene)
- Optional max_tail_sec truncation after peak + smooth fade-in/fade-out
- Optional subtle pitch_ratio (asetrate + aresample) for organic non-robotic repeated clicks/flips
- VO-friendly notch EQ (1.5-3.5kHz -3dB) on sustained beds
- Mixes via FFmpeg into a 48kHz stereo WAV with safety limiter.
"""
from __future__ import annotations
import argparse
import array
import json
import os
import subprocess
import sys

FFMPEG = "/opt/homebrew/bin/ffmpeg"
if not os.path.exists(FFMPEG):
    FFMPEG = "ffmpeg"


def detect_peak_sec(path: str, max_duration: float | None = None) -> tuple[float, float]:
    """Decode audio to 16kHz mono s16le PCM and return (peak_sec, actual_duration_sec)."""
    cmd = [FFMPEG, "-v", "error", "-i", path]
    if max_duration is not None:
        cmd += ["-t", str(max_duration)]
    cmd += ["-ac", "1", "-ar", "16000", "-f", "s16le", "-"]
    raw = subprocess.check_output(cmd)
    samples = array.array("h")
    samples.frombytes(raw)
    if not samples:
        return 0.0, 0.0

    max_abs = 0
    peak_idx = 0
    for i, s in enumerate(samples):
        a = -s if s < 0 else s
        if a > max_abs:
            max_abs = a
            peak_idx = i

    return peak_idx / 16000.0, len(samples) / 16000.0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("cue_json", help="Path to SFX cue JSON")
    args = parser.parse_args()

    with open(args.cue_json, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    total_dur = float(cfg["total_duration_sec"])
    sr = int(cfg.get("sample_rate", 48000))
    out_wav = cfg["output_wav"]
    cues = cfg["cues"]

    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)

    missing = [c["path"] for c in cues if not os.path.exists(c["path"])]
    if missing:
        print("ERROR: Missing SFX files:", file=sys.stderr)
        for m in missing:
            print(f"  - {m}", file=sys.stderr)
        sys.exit(1)

    ffmpeg_inputs = [
        "-f", "lavfi", "-t", f"{total_dur:.3f}",
        "-i", f"anullsrc=channel_layout=stereo:sample_rate={sr}",
    ]
    filter_parts = []
    mix_labels = ["[0:a]"]

    print(f"Building SFX mix ({len(cues)} cues, {total_dur:.2f}s @ {sr}Hz) -> {out_wav}")
    for idx, cue in enumerate(cues, start=1):
        path = cue["path"]
        align = cue.get("align", "peak")
        target_sec = float(cue["time_sec"])
        dur_limit = cue.get("duration_sec")
        max_lead_sec = cue.get("max_lead_sec")
        max_tail_sec = cue.get("max_tail_sec")
        gain_db = float(cue.get("gain_db", -14))
        fade_in = float(cue.get("fade_in", 0.0))
        fade_out = float(cue.get("fade_out", 0.0))
        vo_notch = bool(cue.get("vo_notch_eq", False))
        pitch_ratio = float(cue.get("pitch_ratio", 1.0))

        peak_sec, clip_dur = detect_peak_sec(path, dur_limit)
        trim_start = 0.0
        trim_end = dur_limit if dur_limit is not None else clip_dur

        if align == "peak":
            # Enforce anti-bleed max_lead_sec cap before peak
            eff_lead = peak_sec
            if max_lead_sec is not None and peak_sec > float(max_lead_sec):
                trim_start = peak_sec - float(max_lead_sec)
                eff_lead = float(max_lead_sec)
                if fade_in < 0.02:
                    fade_in = 0.03  # smooth de-click fade when trimming lead

            if max_tail_sec is not None:
                trim_end = min(trim_end, peak_sec + float(max_tail_sec))
                if fade_out < 0.04:
                    fade_out = 0.08

            raw_start = target_sec - eff_lead
            if raw_start < 0:
                trim_start += -raw_start
                start_sec = 0.0
            else:
                start_sec = raw_start
        else:
            start_sec = max(0.0, target_sec)

        delay_ms = int(round(start_sec * 1000))
        ffmpeg_inputs += ["-i", path]

        chain = [f"[{idx}:a]aformat=sample_fmts=fltp:sample_rates={sr}:channel_layouts=stereo"]
        eff_dur = max(0.01, trim_end - trim_start)
        if trim_start > 0 or trim_end < clip_dur:
            chain.append(f"atrim=start={trim_start:.3f}:end={trim_end:.3f},asetpts=PTS-STARTPTS")
        if abs(pitch_ratio - 1.0) > 1e-3:
            new_sr = int(round(sr * pitch_ratio))
            chain.append(f"asetrate={new_sr},aresample={sr}")
            eff_dur = eff_dur / pitch_ratio
        if vo_notch:
            chain.append("equalizer=f=2400:t=q:w=1.2:g=-3")
        if fade_in > 0:
            fi = min(fade_in, eff_dur * 0.45)
            chain.append(f"afade=t=in:st=0:d={fi:.3f}")
        if fade_out > 0 and eff_dur > 0.02:
            fo = min(fade_out, eff_dur * 0.65)
            fo_start = max(0.0, eff_dur - fo)
            chain.append(f"afade=t=out:st={fo_start:.3f}:d={fo:.3f}")
        chain.append(f"volume={gain_db:.1f}dB")
        chain.append(f"adelay={delay_ms}|{delay_ms}")

        label = f"[s{idx}]"
        filter_parts.append(",".join(chain) + label)
        mix_labels.append(label)

        print(
            f"  [{cue['scene']}] {cue['id']:18s} target={target_sec:6.2f}s  "
            f"peak={peak_sec:4.2f}s  start={start_sec:6.2f}s  dur={eff_dur:4.2f}s  gain={gain_db:+5.1f}dB"
        )

    filter_parts.append(
        "".join(mix_labels)
        + f"amix=inputs={len(mix_labels)}:duration=first:dropout_transition=0:normalize=0,"
        + f"alimiter=limit=0.88:attack=5:release=50,"
        + f"atrim=0:{total_dur:.3f}[out]"
    )

    cmd = [
        FFMPEG, "-y", "-v", "warning",
        *ffmpeg_inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[out]",
        "-c:a", "pcm_s16le",
        "-ar", str(sr),
        "-ac", "2",
        out_wav,
    ]
    subprocess.check_call(cmd)
    size_mb = os.path.getsize(out_wav) / (1024 * 1024)
    print(f"Done! Wrote {out_wav} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
