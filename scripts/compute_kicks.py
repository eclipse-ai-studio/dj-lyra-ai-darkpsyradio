#!/usr/bin/env python3
"""
DJ Lyra Ai - Kick timings for the CLUB SPACIA floor visualizer
================================================================
The CLUB SPACIA floor (docs/club.html) shakes the picture and flashes the
lights on every kick of the mix. This script finds the kicks and writes them
to docs/kicks/<archive identifier>.json.

Kept in rotation (everything else in docs/kicks/ is deleted):
  - the mix waiting to be published (newest unpublished, not superseded)
  - the newest published mix
  - the one published before it
Missing files are made: the new mix from output/weekly_mix.mp3 when it is
there, the others by downloading them from the Internet Archive.

A failure here never stops the weekly pipeline: the page falls back to a
light steady pulse when a mix has no kick file.

Usage:
    python scripts/compute_kicks.py
File format: {"v": 1, "d": [gap_ms, gap_ms, ...]}  (gaps between kicks, first one from 0)
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfiltfilt, find_peaks

MIXES_JSON_PATH = Path("docs/mixes.json")
KICKS_DIR = Path("docs/kicks")
LOCAL_MIX = Path("output/weekly_mix.mp3")
SR = 4000  # plenty for a kick (we only look below ~150 Hz)


def archive_id(mix: dict):
    m = re.search(r"/details/([^/?#]+)", mix.get("archive_url") or "")
    return m.group(1) if m else None


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32)


def onset_strength(x: np.ndarray):
    """10 ms frames: how sharply the low end (kick band) rises, and how loud it is."""
    low = sosfiltfilt(butter(4, [35, 140], btype="band", fs=SR, output="sos"), x)
    hop = SR // 100
    n = len(low) // hop
    env = np.sqrt(np.mean(low[: n * hop].reshape(n, hop) ** 2, axis=1))
    lenv = np.log1p(env * 200)
    o = np.maximum(np.diff(lenv, prepend=lenv[0]), 0)
    return o, lenv


def local_period(o: np.ndarray, lo_bpm: float, hi_bpm: float) -> np.ndarray:
    """Beat length (in frames) for every frame, from 12 s windows."""
    lags = np.arange(int(6000 / hi_bpm), int(6000 / lo_bpm) + 2)
    win, hop = 1200, 400
    centers, periods = [], []
    for s in range(0, max(1, len(o) - win), hop):
        w = o[s : s + win] - o[s : s + win].mean()
        if w.std() < 1e-6:
            continue
        ac = np.array([np.dot(w[:-l], w[l:]) for l in lags])
        i = int(np.argmax(ac))
        p = float(lags[i])
        if 0 < i < len(ac) - 1:  # finer than one frame
            a, b, c = ac[i - 1], ac[i], ac[i + 1]
            d = a - 2 * b + c
            if d != 0:
                p += 0.5 * (a - c) / d
        centers.append(s + win / 2)
        periods.append(p)
    if not periods:
        return np.full(len(o), 6000 / ((lo_bpm + hi_bpm) / 2))
    periods = np.array(periods)
    med = np.median(periods)
    periods = np.where(np.abs(periods - med) > med * 0.08, med, periods)  # odd windows (breakdowns) follow the rest
    return np.interp(np.arange(len(o)), centers, periods)


def track_beats(o: np.ndarray, period: np.ndarray, tight: float = 120.0) -> np.ndarray:
    """Dynamic-programming beat tracker (Ellis 2007) that follows a slowly changing tempo."""
    n = len(o)
    score = o.astype(np.float64).copy()
    back = np.full(n, -1)
    for t in range(n):
        P = period[t]
        a, b = int(t - 2 * P), int(t - P / 2)
        if b <= 0:
            continue
        a = max(a, 0)
        prev = np.arange(a, b)
        pen = -tight * np.log((t - prev) / P) ** 2
        cand = score[a:b] + pen
        j = int(np.argmax(cand))
        score[t] = o[t] + cand[j]
        back[t] = a + j
    # start from the best place near the end and walk back
    P = period[-1]
    tail = max(0, int(n - 2 * P))
    t = tail + int(np.argmax(score[tail:]))
    beats = []
    while t >= 0:
        beats.append(t)
        t = back[t]
    return np.array(beats[::-1])


def find_kicks(x: np.ndarray, lo_bpm: float = 125, hi_bpm: float = 175) -> list[int]:
    """Kick times in ms: the beat grid of the mix, kept only where a kick is actually sounding."""
    o, lenv = onset_strength(x)
    period = local_period(o, lo_bpm, hi_bpm)
    beats = track_beats(o, period)
    # land each beat on the actual attack nearby
    out = []
    for b in beats:
        a, c = max(0, b - 3), min(len(o), b + 4)
        out.append(a + int(np.argmax(o[a:c])))
    out = np.array(out)
    # quiet parts (breakdowns): no flashing. A kick = a clear rise in the low end.
    ref = np.convolve(o, np.ones(400) / 400, mode="same")  # 4 s average rise
    loud = np.convolve(lenv, np.ones(200) / 200, mode="same")
    gate = 0.3 * np.percentile(loud, 95)
    keep = [b for b in out if o[b] > 2.2 * ref[b] and loud[b] > gate and o[b] > 0.01]
    return [int(b * 10) for b in keep]


def write(identifier: str, times: list[int]):
    gaps = []
    prev = 0
    for t in times:
        gaps.append(t - prev)
        prev = t
    KICKS_DIR.mkdir(parents=True, exist_ok=True)
    (KICKS_DIR / f"{identifier}.json").write_text(json.dumps({"v": 1, "d": gaps}, separators=(",", ":")))


def download(url: str, dest: Path):
    import requests
    with requests.get(url, stream=True, timeout=120) as r:
        r.raise_for_status()
        with open(dest, "wb") as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)


def main():
    if not MIXES_JSON_PATH.exists():
        print("no mixes.json")
        return
    mixes = json.loads(MIXES_JSON_PATH.read_text())
    published = sorted([m for m in mixes if m.get("published") and m.get("publish_date")],
                       key=lambda m: m["publish_date"], reverse=True)
    waiting = [m for m in mixes if not m.get("published") and not m.get("superseded")]
    targets = []
    if waiting:
        targets.append((waiting[-1], True))
    for m in published[:2]:
        targets.append((m, False))

    keep = set()
    for mix, is_new in targets:
        ident = archive_id(mix)
        if not ident:
            continue
        keep.add(f"{ident}.json")
        if (KICKS_DIR / f"{ident}.json").exists():
            print(f"[kicks] {ident}: already there")
            continue
        try:
            if is_new and LOCAL_MIX.exists():
                x = decode(LOCAL_MIX)
            else:
                with tempfile.TemporaryDirectory() as td:
                    p = Path(td) / "mix.mp3"
                    print(f"[kicks] downloading {mix['audio_url']}")
                    download(mix["audio_url"], p)
                    x = decode(p)
            times = find_kicks(x)
            write(ident, times)
            mins = len(x) / SR / 60
            print(f"[kicks] {ident}: {len(times)} kicks in {mins:.1f} min (~{len(times) / max(mins, 0.1):.0f} per min)")
        except Exception as e:  # never stop the pipeline for this
            print(f"[kicks] {ident}: skipped ({e})")

    if KICKS_DIR.exists():
        for f in KICKS_DIR.glob("*.json"):
            if f.name not in keep:
                f.unlink()
                print(f"[kicks] removed old {f.name}")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"[kicks] failed: {e}")
    sys.exit(0)
