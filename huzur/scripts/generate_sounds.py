"""Generates the app's original ambient sound loops and bell.

All sounds are synthesized from scratch (no third-party recordings), so they
are free to ship. Run:  python3 scripts/generate_sounds.py
Requires numpy and ffmpeg (to encode .m4a).
"""
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sounds")
rng = np.random.default_rng(7)


def shaped_noise(n, lo, hi, tilt=0.0):
    """Band-limited noise made in the frequency domain (fast, loop-friendly)."""
    f = np.fft.rfftfreq(n, 1 / SR)
    spec = rng.normal(size=len(f)) + 1j * rng.normal(size=len(f))
    mask = (f >= lo) & (f <= hi)
    spec *= mask
    ff = np.where(f == 0, 1, f)
    spec *= ff ** (-tilt)
    x = np.fft.irfft(spec, n)  # FFT noise is periodic -> loops seamlessly
    return x / np.max(np.abs(x))


def periodic_lfo(n, cycles, phase=0.0):
    t = np.arange(n) / n
    return np.sin(2 * np.pi * cycles * t + phase)


def norm(x, peak=0.8):
    return x / np.max(np.abs(x)) * peak


def save(name, x):
    os.makedirs(OUT, exist_ok=True)
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        path = tmp.name
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    dst = os.path.join(OUT, f"{name}.m4a")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-c:a", "aac", "-b:a", "96k", dst],
        check=True,
    )
    os.remove(path)
    print("wrote", dst, os.path.getsize(dst) // 1024, "KB")


def wrap_add(buf, start, sig):
    """Add sig into buf starting at start, wrapping around (keeps loops seamless)."""
    n = len(buf)
    idx = (np.arange(len(sig)) + start) % n
    np.add.at(buf, idx, sig)


def rain(sec=40):
    n = SR * sec
    base = shaped_noise(n, 400, 9000, tilt=0.35)
    rumble = shaped_noise(n, 40, 300, tilt=0.5) * 0.35
    drops = np.zeros(n)
    for _ in range(sec * 60):
        L = int(SR * rng.uniform(0.004, 0.02))
        env = np.exp(-np.linspace(0, 8, L))
        tone = np.sin(2 * np.pi * rng.uniform(1500, 5000) * np.arange(L) / SR)
        wrap_add(drops, rng.integers(n), env * tone * rng.uniform(0.05, 0.25))
    swell = 0.85 + 0.15 * periodic_lfo(n, 3)
    return norm((base * 0.55 + rumble + drops) * swell, 0.7)


def ocean(sec=48):
    n = SR * sec
    noise = shaped_noise(n, 60, 5000, tilt=0.6)
    hiss = shaped_noise(n, 2000, 10000, tilt=0.2)
    wave_env = np.clip(periodic_lfo(n, 6, -np.pi / 2), -1, 1)
    wave_env = ((wave_env + 1) / 2) ** 2.2
    return norm(noise * (0.15 + 0.85 * wave_env) + hiss * 0.25 * wave_env ** 2, 0.7)


def forest(sec=40):
    n = SR * sec
    wind = shaped_noise(n, 80, 2500, tilt=0.7) * (0.6 + 0.4 * periodic_lfo(n, 2))
    leaves = shaped_noise(n, 3000, 9000, tilt=0.1) * 0.12 * (0.5 + 0.5 * periodic_lfo(n, 5, 1))
    birds = np.zeros(n)
    for _ in range(sec // 2):
        start = rng.integers(n)
        f0 = rng.uniform(2200, 4200)
        for k in range(rng.integers(2, 6)):
            L = int(SR * rng.uniform(0.06, 0.16))
            t = np.arange(L) / SR
            sweep = f0 * (1 + 0.25 * np.sin(2 * np.pi * rng.uniform(8, 20) * t))
            phase = 2 * np.pi * np.cumsum(sweep) / SR
            env = np.sin(np.pi * np.linspace(0, 1, L)) ** 2
            wrap_add(birds, start + k * int(SR * 0.19), np.sin(phase) * env * 0.18)
    return norm(wind * 0.5 + leaves + birds, 0.7)


def night(sec=30):
    n = SR * sec
    air = shaped_noise(n, 60, 1200, tilt=0.8) * 0.35
    crickets = np.zeros(n)
    for _ in range(sec * 3):
        start = rng.integers(n)
        f = rng.uniform(4200, 5200)
        for k in range(rng.integers(3, 7)):
            L = int(SR * 0.035)
            t = np.arange(L) / SR
            env = np.sin(np.pi * np.linspace(0, 1, L))
            wrap_add(crickets, start + k * int(SR * 0.06), np.sin(2 * np.pi * f * t) * env * 0.07)
    return norm(air + crickets, 0.6)


def fire(sec=30):
    n = SR * sec
    roar = shaped_noise(n, 30, 600, tilt=0.9)
    roar *= 0.7 + 0.3 * periodic_lfo(n, 7)
    crackle = np.zeros(n)
    for _ in range(sec * 25):
        L = int(SR * rng.uniform(0.001, 0.006))
        sig = rng.normal(size=L) * np.exp(-np.linspace(0, 6, L)) * rng.uniform(0.1, 0.6)
        wrap_add(crackle, rng.integers(n), sig)
    return norm(roar * 0.6 + crackle, 0.7)


def bowl_drone(sec=40):
    """Warm singing-bowl / om drone. Frequencies chosen to complete whole cycles in the loop."""
    n = SR * sec
    t = np.arange(n) / SR
    out = np.zeros(n)
    base = 110.0  # A2
    for ratio, amp in [(1, 1.0), (2, 0.5), (2.76, 0.35), (4.07, 0.2), (5.4, 0.1), (1.5, 0.3)]:
        f = round(base * ratio * sec) / sec  # snap to loop length
        beat = 1 + 0.25 * periodic_lfo(n, rng.integers(2, 6), rng.uniform(0, 6))
        out += amp * beat * np.sin(2 * np.pi * f * t)
    air = shaped_noise(n, 100, 800, tilt=0.6) * 0.05
    return norm(out + air, 0.55)


def bell(sec=7):
    n = SR * sec
    t = np.arange(n) / SR
    out = np.zeros(n)
    for ratio, amp, decay in [(1, 1, 1.6), (2.0, 0.6, 2.2), (2.76, 0.5, 2.8), (5.4, 0.25, 4), (8.9, 0.1, 6)]:
        f = 528 * ratio
        out += amp * np.exp(-t * decay / 2) * np.sin(2 * np.pi * f * t + rng.uniform(0, 6))
    attack = np.minimum(1, t / 0.004)
    return norm(out * attack, 0.85)


if __name__ == "__main__":
    for name, fn in [
        ("rain", rain),
        ("ocean", ocean),
        ("forest", forest),
        ("night", night),
        ("fire", fire),
        ("bowl", bowl_drone),
        ("bell", bell),
    ]:
        save(name, fn())
