# python3 scripts/sfx/church-bell.py [ziel.wav]: die Turmglocke der Great Arena (public/sounds/church_bell.ogg), ein einzelner Schlag mit langem Nachklang.
# Gebaut aus den Teiltönen einer gestimmten Kirchenglocke (Unterton, Prime, Mollterz, Quinte, Oberoktave und die höheren Schlagtöne). Jeder Teilton ist ein leicht verstimmtes Paar: das gibt die Schwebung
# einer echten Glocke. Hohe Teiltöne verklingen schnell, der Unterton trägt am längsten. Dazu der Schlag des Klöppels (kurzes Rauschen) und der Raum des Platzes (frühe Rückwürfe und Hall).
import sys, os, wave, subprocess, tempfile, numpy as np
SR, D, F = 48000, 7.0, 233.1   # Prime b
T = np.arange(int(SR * D)) / SR
# Verhältnis zur Prime, Lautstärke, Abklingzeit in s (auf -60 dB), Schwebung in Hz
TEILE = [(.5, .55, 11, .35), (1, .6, 7.5, .6), (1.189, .8, 6, .8), (1.506, .28, 3.6, 1.1), (2, 1, 4.6, .9), (2.51, .3, 2.2, 1.6), (2.66, .3, 2.0, 1.9), (3.01, .42, 1.9, 1.4), (4.17, .3, 1.25, 2.2), (5.43, .2, .8, 2.6), (6.8, .13, .5, 3.1), (8.21, .08, .32, 3.7), (9.7, .05, .22, 4)]
z = np.random.default_rng(8)
s = np.zeros_like(T)
for v, laut, ab, schw in TEILE:
    e = np.exp(-6.9 * T / ab) * (1 - np.exp(-T / .0012))
    for vz in (-.5, .5):
        s += .5 * laut * e * np.sin(2 * np.pi * (F * v + vz * schw) * T + z.uniform(0, 6.28))
r = z.standard_normal(len(T)); R_ = np.fft.rfft(r); fr = np.fft.rfftfreq(len(T), 1 / SR); R_ *= np.exp(-(np.log2(np.maximum(fr, 1) / 1500) / 1.0) ** 2); r = np.fft.irfft(R_, len(T)); r /= np.abs(r).max()
s += .5 * r * np.exp(-T / .009)
L = np.stack([s, s], 1)
for k, (d, g) in enumerate([(.031, .2), (.047, .17), (.071, .15), (.113, .12), (.167, .1), (.23, .08), (.31, .06)]):
    q = int(d * SR); L[q:, k % 2] += s[:-q] * g
h = z.standard_normal((int(SR * 2.4), 2)) * np.exp(-np.arange(int(SR * 2.4)) / SR / .55)[:, None]; n = 1 << 19
for c in (0, 1):
    H = np.fft.rfft(h[:, c], n); H *= np.exp(-np.fft.rfftfreq(n, 1 / SR) / 2600); w = np.fft.irfft(np.fft.rfft(s, n) * H, n)[:len(s)]; L[:, c] += w / np.abs(w).max() * .22
L *= np.minimum(1, (D - T) / 1.2)[:, None]; L *= .89 / np.abs(L).max()
ziel = sys.argv[1] if len(sys.argv) > 1 else None
with tempfile.TemporaryDirectory() as o:
    p = ziel or os.path.join(o, 'g.wav')
    f = wave.open(p, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((L * 32767).astype('<i2').tobytes()); f.close()
    if not ziel:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-c:a', 'libvorbis', '-q:a', '4', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'sounds', 'church_bell.ogg')], check=True)
