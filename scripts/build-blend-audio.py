"""Joins the approved letter recordings into words, for the blending practice.

Nothing is generated: every sound comes from public/audio/sound-only. A voiced sound is made
longer or shorter by repeating or skipping its own pitch periods, and its pitch is evened out
so that the sounds run together. Each word gets three goes: slow, faster, normal speed.

Run it again after a letter recording is replaced (needs numpy and ffmpeg):
    python3 scripts/build-blend-audio.py
It writes public/audio/words and the matching entries in audio.json.
A word with a real recording is better: put its address in audio.json and remove "blend".
"""
import json
import subprocess
from functools import lru_cache
from pathlib import Path

import numpy as np

RATE = 44100
ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / 'public/audio'
DATA = ROOT / 'public/content/learning/audio.json'

# The steady part of each recording, in seconds, and its usual pitch in Hz.
VOICED = {'a': ('A', 0.25, 0.37), 'i': ('I', 0.27, 0.38), 'u': ('U', 0.26, 0.37), 'n': ('N', 0.56, 0.86), 'm': ('M', 0.62, 0.92),
          'e': ('E', 0.25, 0.35), 'o': ('O', 0.25, 0.35), 'l': ('L', 0.60, 0.84), 'r': ('R', 0.42, 0.80), 'w': ('W', 0.29, 0.43), 'z': ('Z', 0.36, 0.74)}
# Short sounds are used as they are, from just before the burst.
SHORT = {'t': ('T', 0.235, 0.42), 'p': ('P', 0.235, 0.40)}
WORDS = ['at', 'in', 'it', 'am', 'an', 'up']
# Seconds for the vowel and for a held last sound, in each go.
GOES = [(0.95, 0.70), (0.50, 0.42), (0.21, 0.25)]
PITCH = (212, 178)
LEAD = 0.03
CLOSURE = 0.075  # the silence while the mouth closes for /t/ or /p/
JOIN = 0.05

# Longer words. Seconds for each go, by where the sound comes: a first sound that can be held, one after it
# in a blend, the vowel, a held sound before a last short one, and a held last sound.
TIMES = [
    {'first': 0.42, 'second': 0.34, 'vowel': 0.75, 'middle': 0.34, 'last': 0.50},
    {'first': 0.25, 'second': 0.20, 'vowel': 0.42, 'middle': 0.21, 'last': 0.36},
    {'first': 0.10, 'second': 0.07, 'vowel': 0.18, 'middle': 0.09, 'last': 0.23},
]
VOWELS = set('aeiou')
# Loudness beside the vowel, as in natural speech.
LOUD = {'m': 0.10, 'n': 0.10, 'l': 0.10, 'r': 0.10, 'w': 0.09, 'z': 0.065}
# Breathy sounds: where they start, the longest they can be held, and their loudness.
BREATHY = {'s': ('S', 0.28, 0.44, 0.045), 'f': ('F', 0.26, 0.42, 0.024), 'h': ('H', 0.145, 0.12, 0.035)}
# Short sounds: where the burst starts, how much is used before a vowel and at the end of a word, and the highest peak.
BURST = {'p': ('P', 0.235, 0.055, 0.15, 0.24), 't': ('T', 0.235, 0.060, 0.16, 0.26), 'k': ('ck', 0.235, 0.060, 0.17, 0.26),
         'b': ('B', 0.238, 0.040, 0.075, 0.30), 'd': ('D', 0.238, 0.040, 0.080, 0.30), 'g': ('G', 0.312, 0.050, 0.085, 0.30)}


@lru_cache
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


def shaped(x, rise, fall):
    n = len(x)
    ramp = np.minimum(1, np.arange(n) / (rise * RATE)) * np.minimum(1, np.arange(n)[::-1] / (fall * RATE))
    return x * ramp


def light_end(c, n):
    """/b/, /d/ or /g/ at the end of a word: the voice hums on behind the closed mouth, then a small release.
    With its full recording the sound carries a vowel and is heard as another syllable."""
    hum = load('G')[int(0.255 * RATE):int(0.310 * RATE)]
    hum = shaped(hum, 0.012, 0.02)
    hum *= 0.035 / np.sqrt(np.mean(hum ** 2))
    name, start = BURST[c][:2]
    burst = load(name)[int(start * RATE):int((start + 0.03) * RATE)]
    spectrum = np.fft.rfft(burst, 4096)
    spectrum *= np.clip((np.fft.rfftfreq(4096, 1 / RATE) - 500) / 400, 0, 1)  # leaves out the voice of the vowel
    burst = shaped(np.fft.irfft(spectrum)[:len(burst)], 0.002, 0.022)
    out = np.zeros(n)
    out[:len(hum)] += hum
    at = int(0.058 * RATE)
    out[at:at + len(burst)] += burst * 0.11 / np.abs(burst).max()
    return out


def join_long(sounds, times):
    """A word with a first consonant: each sound goes on a timeline, then the voiced ones are laid in runs."""
    vowel_at = next(i for i, c in enumerate(sounds) if c in VOWELS)
    n = len(sounds)
    t = LEAD
    laid, cues = [], []
    for i, c in enumerate(sounds):
        if c in BURST:
            _, _, short, full, _ = BURST[c]
            after_s = i == 1 and sounds[0] == 's'
            light = i == n - 1 and c in 'bdg'
            if light:
                t -= 0.005
            elif i:
                t += 0.055 if after_s or sounds[i - 1] not in VOWELS else 0.07
            length = 0.09 if light else full if i == n - 1 else 0.022 if after_s else short
        elif i < vowel_at:
            length = times['first' if i == 0 else 'second']
        elif i == vowel_at:
            length = times['vowel'] + (0.03 if sounds[-1] in 'bdg' and n == vowel_at + 2 else 0)
        else:
            length = times['last' if i == n - 1 else 'middle']
        if c in BREATHY:
            length = min(length, BREATHY[c][2])
        if c == 'w':
            length = min(length, 0.25)
        laid.append((c, t, t + length))
        cues.append(t)
        t += length
    end = t
    out = np.zeros(int((end + 0.3) * RATE))
    rng = np.random.default_rng(1)

    for i, (c, a, b) in enumerate(laid):
        if c in BREATHY:
            name, start, _, level = BREATHY[c]
            # It runs a little into its neighbours.
            pre = 0.02 if i and laid[i - 1][0] in VOICED else 0
            x = load(name)[int(start * RATE):int((start + b - a + pre + 0.015) * RATE)]
            x = shaped(x, 0.03 if pre or i == 0 else 0.012, 0.09 if i == n - 1 else 0.02)
            out_at, x = a - pre, x * level / np.sqrt(np.mean(x ** 2))
        elif c in BURST:
            if i == n - 1 and c in 'bdg':
                x = light_end(c, int((b - a) * RATE))
                s = int(a * RATE)
                out[s:s + len(x)] += x
                continue
            name, start, _, _, peak = BURST[c]
            x = load(name)[int(start * RATE):int((start + b - a + (0 if i == n - 1 else 0.012)) * RATE)]
            x = shaped(x, 0.002, 0.055 if i == n - 1 else 0.014)
            out_at, x = a, x * peak / np.abs(x).max()
        else:
            continue
        s = int(out_at * RATE)
        out[s:s + len(x)] += x

    runs = []
    for i, (c, a, b) in enumerate(laid):
        if c not in VOICED:
            continue
        if runs and runs[-1][-1][0] == i - 1:
            runs[-1].append((i, c, a, b))
        else:
            runs.append([(i, c, a, b)])
    total = sum(b - a for run in runs for _, _, a, b in run)
    passed = 0
    for run in runs:
        begin, stop = run[0][2], run[-1][3]
        grains = {c: periods(c) for _, c, _, _ in run}
        fall = 0.09 if run[-1][0] == n - 1 else 0.025
        rise = 0.03 if run[0][0] == 0 else 0.015
        t = begin
        while t < stop:
            hz = PITCH[0] + (PITCH[1] - PITCH[0]) * (passed + t - begin) / total
            fade = min(1, (t - begin + 0.003) / rise) * min(1, (stop - t) / fall)
            for k, (_, c, a, b) in enumerate(run):
                edge = min(JOIN, (b - a) * 0.6)
                into = 1 if k == 0 else np.clip((t - a) / edge + 0.5, 0, 1)
                away = 1 if k == len(run) - 1 else np.clip((b - t) / min(JOIN, (run[k + 1][3] - run[k + 1][2]) * 0.6) + 0.5, 0, 1)
                weight = np.sin(into * np.pi / 2) * np.sin(away * np.pi / 2)
                if weight > 0:
                    source, level = grains[c]
                    progress = np.clip((t - a) / (b - a), 0, 1)
                    add(out, pick(source, progress, rng), int(t * RATE), fade * weight * LOUD.get(c, 0.13) / level)
            t += (1 + rng.normal(0, 0.006)) / hz
        passed += stop - begin
    return out[:int((end + 0.12) * RATE)], [round(c, 3) for c in cues], round(end, 3)


def long_words():
    """Every blending word whose letters are all recorded, from the content files."""
    content = DATA.parent
    words = {w['id']: w for w in json.loads((content / 'words.json').read_text())['words']}
    activities = json.loads((content / 'activities.json').read_text())['activities'].values()
    known = set(VOICED) | set(BREATHY) | set(BURST)
    found = {}
    for a in activities:
        for w in a['words'] if a['type'] == 'blending' else []:
            word = words[w['wordId']]
            sounds = [s.removeprefix('sound-') for s in word['soundIds']]
            if len(sounds) > 2 and all(s in known for s in sounds):
                found[word['text']] = sounds
    return found


def main():
    (AUDIO / 'words').mkdir(exist_ok=True)
    data = json.loads(DATA.read_text())
    for word, sounds in {**{w: None for w in WORDS}, **long_words()}.items():
        goes = []
        for i in range(3):
            x, cues, end = join_long(sounds, TIMES[i]) if sounds else join(word, *GOES[i])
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
