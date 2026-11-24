"""Audio pipeline for the PortPilot tutorial video (run from video/tutorial).

  python ../tools/audio.py vo       # TTS each script.json line -> assets/vo/<id>.wav,
                                    # timing.json, assets/narration.wav, transcript.json
  python ../tools/audio.py master   # narration + ducked music + sfx.json cues -> assets/master.wav

`vo` needs HYPERFRAMES_PYTHON pointing at a Python with kokoro-onnx and soundfile.
`master` needs assets/music.wav (tools/music.py) and sfx.json (node build.mjs).
"""
import json
import os
import subprocess
import sys

HF = ['npx', '-y', 'hyperframes@0.9.23']
GAP, LEAD, TAIL = 0.55, 0.8, 2.2          # silence between lines, before first, after last
VOICE = 'af_heart'
SFX_VOL = {'click': 0.55, 'whoosh': 0.35, 'chime': 0.6}


def dur(path):
    return float(subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))


def vo():
    lines = json.load(open('script.json', encoding='utf8'))
    os.makedirs('assets/vo', exist_ok=True)
    for ln in lines:
        subprocess.check_call(HF + ['tts', ln['say'], '-v', VOICE, '-s', '1.0', '-o', f"assets/vo/{ln['id']}.wav"],
                              shell=os.name == 'nt')
    ids = [ln['id'] for ln in lines]
    durs = {i: dur(f'assets/vo/{i}.wav') for i in ids}
    t, starts = LEAD, {}
    for i in ids:
        starts[i] = round(t, 3)
        t += durs[i] + GAP
    total = round(t + TAIL, 2)
    json.dump({'starts': starts, 'durs': durs, 'total': total}, open('timing.json', 'w'), indent=1)

    inputs, filt = [], []
    for k, i in enumerate(ids):
        ms = int(starts[i] * 1000)
        inputs += ['-i', f'assets/vo/{i}.wav']
        filt.append(f'[{k}:a]aresample=48000,adelay={ms}|{ms}[a{k}]')
    filt.append(''.join(f'[a{k}]' for k in range(len(ids)))
                + f'amix=inputs={len(ids)}:normalize=0,apad=whole_dur={total},loudnorm=I=-16:TP=-1.5:LRA=11[out]')
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt),
                           '-map', '[out]', '-t', str(total), '-ar', '48000', 'assets/narration.wav'])
    subprocess.check_call(HF + ['transcribe', 'assets/narration.wav', '-d', '.', '--json'], shell=os.name == 'nt')
    print('total', total, 's; music must be regenerated at this length: python ../tools/music.py assets', total)


def master():
    total = json.load(open('timing.json'))['total']
    if abs(dur('assets/music.wav') - total) > 0.5:
        sys.exit(f'music.wav length != {total}s. Run: python ../tools/music.py assets {total}')
    sfx = json.load(open('sfx.json'))
    inputs = ['-i', 'assets/narration.wav', '-i', 'assets/music.wav']
    filt = ['[1:a]volume=0.32,aresample=48000[mus]',
            '[0:a]aresample=48000,asplit=2[vo][key]',
            '[mus][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[duck]']
    mix = ['[vo]', '[duck]']
    for i, (name, t) in enumerate(sfx):
        ms = int(t * 1000)
        inputs += ['-i', f'assets/sfx/{name}.wav']
        filt.append(f'[{i + 2}:a]aresample=48000,volume={SFX_VOL[name]},adelay={ms}|{ms}[s{i}]')
        mix.append(f'[s{i}]')
    filt.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0,alimiter=limit=0.75:level=disabled[out]')  # peaks ~-2.5 dB
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt),
                           '-map', '[out]', '-t', str(total), '-ar', '48000', 'assets/master.wav'])
    print('assets/master.wav written,', total, 's')


if __name__ == '__main__':
    {'vo': vo, 'master': master}[sys.argv[1]]()
