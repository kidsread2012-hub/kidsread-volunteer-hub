"""Joins the approved letter recordings into two-sound words, for the blending practice.

Nothing is generated: every sound comes from public/audio/sound-only. A voiced sound is made
longer or shorter by repeating or skipping its own pitch periods, and its pitch is evened out
so that the two sounds run together. Each word gets three goes: slow, faster, normal speed.

Run it again after a letter recording is replaced (needs numpy and ffmpeg):
    python3 scripts/build-blend-audio.py
It writes public/audio/words and the matching entries in audio.json.
A word with a real recording is better: put its address in audio.json and remove "blend".
"""
import json
import subprocess
from pathlib import Path

import numpy as np

RATE = 44100
ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / 'public/audio'
DATA = ROOT / 'public/content/learning/audio.json'

# The steady part of each recording, in seconds, and its usual pitch in Hz.
VOICED = {'a': ('A', 0.25, 0.37), 'i': ('I', 0.27, 0.38), 'u': ('U', 0.26, 0.37), 'n': ('N', 0.56, 0.86), 'm': ('M', 0.62, 0.92)}
# Short sounds are used as they are, from just before the burst.
SHORT = {'t': ('T', 0.235, 0.42), 'p': ('P', 0.235, 0.40)}
WORDS = ['at', 'in', 'it', 'am', 'an', 'up']
# Seconds for the vowel and for a held last sound, in each go.
GOES = [(0.95, 0.70), (0.50, 0.42), (0.21, 0.25)]
PITCH = (212, 178)
LEAD = 0.03
CLOSURE = 0.075  # the silence while the mouth closes for /t/ or /p/
JOIN = 0.05


def load(name):
    path = AUDIO / 'sound-only' / f'{name}.mp3'
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(out.stdout, np.float32).astype(float)


def periods(sound):
    """The single pitch periods of a voiced recording, two periods wide, at an even loudness."""
    name, start, end = VOICED[sound]
    x = load(name)
    low, high = RATE // 320, RATE // 160
    # One mark a period: the first on the largest peak, the rest where the wave best matches the one before.
    a = int(start * RATE)
    marks = [a + int(np.argmax(np.abs(x[a:a + high])))]
    while marks[-1] < end * RATE:
        m = marks[-1]
        half = high // 2
        ref = x[m - half:m + half]
        lags = np.arange(low, high)
        score = [np.dot(ref, x[m + k - half:m + k + half]) / (np.linalg.norm(x[m + k - half:m + k + half]) + 1e-9) for k in lags]
        marks.append(m + int(lags[int(np.argmax(score))]))
    grains = []
    for before, m, after in zip(marks, marks[1:], marks[2:]):
        p = min(m - before, after - m)
        grains.append(x[m - p:m + p] * np.hanning(2 * p))
    level = np.mean([np.sqrt(np.mean(g ** 2)) for g in grains])
    return [g * level / np.sqrt(np.mean(g ** 2)) for g in grains], level


def pick(grains, progress, rng):
    """Moves through the recording once, however long the sound is held, so that it never wavers."""
    k = round(progress * (len(grains) - 1)) + rng.integers(-1, 2)
    return grains[min(max(k, 0), len(grains) - 1)]


def add(out, grain, centre, gain):
    s = centre - len(grain) // 2
    out[s:s + len(grain)] += grain * gain


def join(word, vowel_time, end_time):
    first, last = word
    held = last in VOICED
    voiced = vowel_time + (end_time if held else 0)
    out = np.zeros(int((LEAD + voiced + 0.4) * RATE))
    vowel, vowel_level = periods(first)
    nasal, nasal_level = periods(last) if held else (None, 1)
    rng = np.random.default_rng(1)
    t = 0.0
    while t < voiced:
        hz = PITCH[0] + (PITCH[1] - PITCH[0]) * t / voiced
        fade = min(1, (t + 0.004) / 0.02) * min(1, (voiced - t) / (0.09 if held else 0.03))
        centre = int((LEAD + 0.01 + t) * RATE)
        mix = np.clip((t - (vowel_time - JOIN / 2)) / JOIN, 0, 1) if held else 0
        if mix < 1:
            add(out, pick(vowel, t / (vowel_time + JOIN), rng), centre, fade * np.cos(mix * np.pi / 2) * 0.13 / vowel_level)
        if mix > 0:
            add(out, pick(nasal, (t - vowel_time + JOIN) / (end_time + JOIN), rng), centre, fade * np.sin(mix * np.pi / 2) * 0.10 / nasal_level)
        # A very small change from period to period keeps a long sound from buzzing.
        t += (1 + rng.normal(0, 0.006)) / hz
    if held:
        cues = [LEAD, LEAD + vowel_time]
        end = LEAD + voiced
    else:
        name, start, stop = SHORT[last]
        burst = load(name)[int(start * RATE):int(stop * RATE)]
        burst = burst * np.minimum(1, np.arange(len(burst))[::-1] / (0.06 * RATE)) * 0.3 / np.abs(burst).max()
        at = LEAD + voiced + CLOSURE
        out[int(at * RATE):int(at * RATE) + len(burst)] += burst
        cues = [LEAD, at]
        end = at + 0.13
    return out[:int((end + 0.12) * RATE)], [round(c, 3) for c in cues], round(end, 3)


def main():
    (AUDIO / 'words').mkdir(exist_ok=True)
    data = json.loads(DATA.read_text())
    for word in WORDS:
        goes = []
        for i, times in enumerate(GOES):
            x, cues, end = join(word, *times)
            x *= 0.7 / np.abs(x).max()
            url = f'/audio/words/{word}{["-slow", "-faster", ""][i]}.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-b:a', '96k', ROOT / f'public{url}'],
                           input=x.astype(np.float32).tobytes(), check=True)
            goes.append({'url': url, 'cues': cues, 'end': end})
        entry = next(r for r in data['recordings'] if r['id'] == f'word-{word}')
        entry.update(url=goes[-1]['url'], blend=goes)
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
