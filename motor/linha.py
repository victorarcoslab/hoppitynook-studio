"""Linha do Hoppity Nook: 1 Short de blocos por rodada. Gemini escreve, Kokoro narra, Chrome desenha (three.js), API do YouTube publica.

    python motor/linha.py [--publicar] [--reusar]      (--reusar aproveita motor/story.json existente)
Nunca usa Claude.
"""
from __future__ import annotations
import json, os, re, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "saida"


def run(cmd, **kw):
    print("+", " ".join(map(str, cmd)), flush=True)
    subprocess.run(cmd, check=True, cwd=HERE, **kw)


def dur(f) -> float:
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]).strip())


def main():
    lig = json.loads((HERE / "ligado.json").read_text())
    publicar = "--publicar" in sys.argv and lig.get("publicar")
    OUT.mkdir(exist_ok=True)
    if not ("--reusar" in sys.argv and (HERE / "story.json").exists()):
        run([sys.executable, "gerar.py"])
    story = json.loads((HERE / "story.json").read_text())
    # voz: alvo 58-74 s
    vel = 1.2
    for _ in range(3):
        run([sys.executable, "audio.py", story.get("voz", "am_puck"), f"{vel:.2f}"])
        d = json.loads((HERE / "words.json").read_text())["dur"]
        if d > 74.5: vel *= d / 71
        elif d < 55: vel *= d / 60
        else: break
    print(f"narração {d:.1f}s vel {vel:.2f}")
    slug = time.strftime("%Y%m%d-%H%M%S", time.gmtime()) + "-" + re.sub(r"[^a-z0-9]+", "-", story["title"].lower()).strip("-")[:50]
    run(["node", "render.mjs", "video", "/tmp/hn_video.mp4"])
    run([sys.executable, "mix.py"])
    mp4 = OUT / f"{slug}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/hn_video.mp4", "-i", "mix.wav", "-af", "loudnorm=I=-14:TP=-1", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(mp4)])
    run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-vf", "fps=1/3,scale=180:-1,tile=8x3", "-frames:v", "1", "-q:v", "4", str(OUT / f"{slug}.jpg")])
    # conferência mínima: duração e imagem não vazia
    dv = dur(mp4); size = mp4.stat().st_size
    luz = subprocess.run(["ffmpeg", "-v", "info", "-i", str(mp4), "-vf", "fps=1,signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-an", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    ys = [float(x) for x in re.findall(r"YAVG=([0-9.]+)", luz)]
    ok = 50 <= dv <= 80 and size > 5e6 and ys and min(ys) > 40
    print(f"conferência: {dv:.1f}s {size / 1e6:.1f}MB brilho mín {min(ys) if ys else 0:.0f} -> {'ok' if ok else 'REPROVADO'}")
    meta = {"title": story["title"], "description": story["description"], "tags": story["tags"], "meta": story["meta"], "dur": dv}
    (OUT / f"{slug}.json").write_text(json.dumps(meta, indent=1, ensure_ascii=False))
    if not ok:
        raise SystemExit("linha: vídeo reprovado na conferência")
    vid = None
    if publicar:
        sys.path.insert(0, str(HERE)); import publicar as pub
        vid = pub.main(str(mp4), str(OUT / f"{slug}.json"))
        with (HERE / "publicados.jsonl").open("a") as f:
            f.write(json.dumps({"id": vid, "title": story["title"], "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                                "publishAt": os.environ.get("PUBLISH_AT", "")}) + "\n")
    (HERE / "historias").mkdir(exist_ok=True)   # guardada para a coletânea longa do dia (longo.py)
    (HERE / "historias" / f"{slug}.json").write_text(json.dumps(dict(story, id=vid), indent=1, ensure_ascii=False))
    feitos = json.loads((HERE / "feitos.json").read_text())
    m = story["meta"]
    feitos.append({"title": story["title"], "thing": m["thing"], "trigger": m["trigger"], "combo": f"{m['trigger']}>{m['thing']}",
                   "friend": m["friend"], "place": m["place"], "id": vid})
    (HERE / "feitos.json").write_text(json.dumps(feitos, indent=0, ensure_ascii=False))
    print("linha: pronto", mp4.name, vid or "(sem publicar)")


if __name__ == "__main__":
    main()
