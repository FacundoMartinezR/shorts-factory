"""Genera música original, narración neural y subtítulos por palabra.
Ejecutar desde cualquier carpeta: python tools/generate_audio.py
"""
import argparse
import asyncio
import json
import math
import re
import subprocess
import sys
import tempfile
import unicodedata
import wave
from pathlib import Path
from array import array

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public' / 'covid'
CAPTIONS = ROOT / 'src' / 'covidCaptions.ts'
SR = 24000
DURATION = 30
SLOT = 5
LEAD = 0.18
TAIL = 0.20
SPEECH = [
    '¿Sabías cómo se propagó el COVID y por qué podría repetirse?',
    'A finales de dos mil diecinueve, apareció un nuevo coronavirus. Se expandió mundialmente.',
    'Al respirar, hablar o toser, las personas infectadas liberaban partículas al aire.',
    'Incluso sin síntomas, podían contagiar. Los espacios mal ventilados aumentaban el riesgo.',
    'Otro virus respiratorio podría propagarse globalmente. Pero una pandemia no es inevitable.',
    'La vigilancia y la ventilación ayudan. Las vacunas reducen las formas graves.',
]


def wav_write(path, samples):
    with wave.open(str(path), 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        if sys.byteorder != 'little':
            samples = array('h', samples)
            samples.byteswap()
        f.writeframes(samples.tobytes())


def make_music():
    """Banda sonora original, sintetizada localmente; no usa canciones ni samples."""
    PUBLIC.mkdir(parents=True, exist_ok=True)
    tau = math.tau
    data = array('h')
    for i in range(SR * DURATION):
        t = i / SR
        fade = min(1, t / 1.1, (DURATION - t) / 1.7)
        # Pedal grave, armonía suspendida y textura de sintetizador.
        drone = .19 * math.sin(tau * 55 * t + .16 * math.sin(tau * .13 * t))
        drone += .10 * math.sin(tau * 82.4069 * t + .3 * math.sin(tau * .09 * t))
        drone += .075 * math.sin(tau * 110 * t)
        chord = .06 * math.sin(tau * 130.8128 * t) * (.55 + .45 * math.sin(tau * .11 * t))
        chord += .04 * math.sin(tau * 164.8138 * t) * (.6 + .4 * math.sin(tau * .08 * t + 1))
        # Pulso discreto, sin percusión agresiva.
        p = t % .75
        pulse = .15 * math.exp(-p * 13) * math.sin(tau * (52 * p + 8 * (1 - math.exp(-p * 10))))
        # Golpe suave al entrar cada escena.
        q = t % SLOT
        hit = .10 * math.exp(-q * 5) * math.sin(tau * 43 * q)
        # Apertura armónica en la escena de prevención.
        resolve = max(0, min(1, (t - 25) / 1.4))
        warm = .08 * resolve * math.sin(tau * 146.8324 * t) + .045 * resolve * math.sin(tau * 220 * t)
        sample = (drone + chord + pulse + hit + warm) * fade
        data.append(round(max(-1, min(1, sample)) * 32767))
    wav_write(PUBLIC / 'ambient.wav', data)
    print('Música: public/covid/ambient.wav (30 segundos)')


def decode_mp3(ffmpeg, path, tempo=1.0):
    cmd = [ffmpeg, '-hide_banner', '-loglevel', 'error', '-i', str(path), '-vn']
    if tempo > 1.0001:
        cmd += ['-af', f'atempo={tempo:.8f}']
    cmd += ['-f', 's16le', '-ac', '1', '-ar', str(SR), 'pipe:1']
    result = subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    data = array('h')
    data.frombytes(result.stdout)
    if sys.byteorder != 'little':
        data.byteswap()
    return data


def normalize_token(text):
    return ''.join(c for c in unicodedata.normalize('NFC', text).casefold() if c.isalnum())


def make_captions(metadata, text, scene_start, tempo, clip_length):
    # Los offsets de Edge TTS están en ticks de 100 ns. Al cambiar la velocidad,
    # se ajustan los tiempos con el mismo factor que se aplicó al audio.
    source = text.split()
    tokens = [str(m['text']) for m in metadata]
    if len(source) == len(tokens) and all(normalize_token(a) == normalize_token(b) for a,b in zip(source,tokens)):
        tokens = source
    words = []
    for m, token in zip(metadata, tokens):
        start = max(0, float(m['offset']) / 10_000_000 / tempo)
        end = min(clip_length, (float(m['offset']) + float(m['duration'])) / 10_000_000 / tempo)
        if start >= clip_length:
            raise RuntimeError('Una marca de subtítulo quedó fuera del audio. Volvé a generar la voz.')
        words.append({'text': token, 'start': round(scene_start + start, 4), 'end': round(scene_start + max(start, end), 4)})
    # Grupos de hasta 4 palabras, evitando líneas excesivamente largas.
    groups = []
    current = []
    for word in words:
        if current and (len(current) >= 4 or len(' '.join(w['text'] for w in current+[word])) > 31):
            groups.append(current)
            current = []
        current.append(word)
        if re.search(r'[.!?]$', word['text']):
            groups.append(current)
            current = []
    if current:
        groups.append(current)
    result = []
    for i, group in enumerate(groups):
        # Mantener la frase visible hasta el próximo grupo o el fin de la voz.
        next_start = groups[i+1][0]['start'] if i+1 < len(groups) else scene_start + clip_length
        end = min(next_start, group[-1]['end'] + .35)
        result.append({'start': group[0]['start'], 'end': round(max(group[0]['start']+.001, end),4), 'words': group})
    return result


async def synthesize(edge_tts, text, voice, rate, output):
    metadata = []
    with output.open('wb') as f:
        communicate = edge_tts.Communicate(text, voice, rate=rate, boundary='WordBoundary')
        async for chunk in communicate.stream():
            if chunk['type'] == 'audio':
                f.write(chunk['data'])
            elif chunk['type'] == 'WordBoundary':
                metadata.append(chunk)
    if not metadata or output.stat().st_size == 0:
        raise RuntimeError('El servicio no devolvió audio o marcas por palabra. Probá otra voz o actualizá edge-tts.')
    return metadata


async def make_voice(voice, rate):
    import edge_tts
    import imageio_ffmpeg
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    all_samples = array('h', [0]) * (SR * DURATION)
    all_captions = []
    max_samples = int((SLOT - LEAD - TAIL) * SR)
    with tempfile.TemporaryDirectory() as tmp:
        for i, text in enumerate(SPEECH):
            mp3 = Path(tmp) / f'scene-{i+1}.mp3'
            print(f'Voz {i+1}/{len(SPEECH)}: {text}', flush=True)
            metadata = await synthesize(edge_tts, text, voice, rate, mp3)
            original = decode_mp3(ffmpeg, mp3)
            if not original:
                raise RuntimeError('FFmpeg no pudo decodificar la voz.')
            tempo = max(1.0, len(original) / max_samples * 1.025)
            if len(original) <= max_samples:
                tempo = 1.0
            if tempo > 1.6:
                raise RuntimeError('Una escena es demasiado larga. Acortá SPEECH o probá --rate=+20%.')
            data = original if tempo == 1 else decode_mp3(ffmpeg, mp3, tempo)
            while len(data) > max_samples and tempo < 1.6:
                tempo *= 1.025
                data = decode_mp3(ffmpeg, mp3, tempo)
            if len(data) > max_samples:
                raise RuntimeError('La voz no entra en la escena. No se recortará la narración.')
            # Normalizar picos, con microfundido para evitar clicks.
            peak = max(1, max(abs(x) for x in data))
            gain = min(2.5, 27000 / peak)
            fade = int(SR * .012)
            for j, x in enumerate(data):
                env = min(1, j / fade, (len(data)-1-j) / fade)
                data[j] = round(x * gain * env)
            start = round((i * SLOT + LEAD) * SR)
            all_samples[start:start+len(data)] = data
            all_captions.extend(make_captions(metadata, text, start/SR, tempo, len(data)/SR))
            print(f'  {len(data)/SR:.2f} s | velocidad adicional: {tempo:.2f}x')
    # Publicar los archivos solamente después de generar todas las escenas.
    wav_write(PUBLIC / 'narration.wav', all_samples)
    header = '''// Generado automáticamente por tools/generate_audio.py.
export type Word = {text: string; start: number; end: number};
export type Caption = {start: number; end: number; words: Word[]};
export const audioReady = true;
export const captions: Caption[] = '''
    CAPTIONS.write_text(header + json.dumps(all_captions, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
    print(f'Voz y subtítulos: {len(all_captions)} grupos, {DURATION} segundos exactos de audio.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--voice', default='es-UY-MateoNeural')
    parser.add_argument('--rate', default='+8%')
    parser.add_argument('--music-only', action='store_true')
    args = parser.parse_args()
    make_music()
    if not args.music_only:
        asyncio.run(make_voice(args.voice, args.rate))
    print('Listo.')


if __name__ == '__main__':
    try:
        main()
    except Exception as exc:
        print(f'ERROR: {exc}', file=sys.stderr)
        sys.exit(1)
