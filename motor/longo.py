"""Longo diário do Hoppity Nook: coletânea 16:9 das últimas histórias (as mesmas dos Shorts do dia, redesenhadas em paisagem).

    python motor/longo.py [--publicar] [N=5]
Reaproveita motor/historias/*.json (gravadas pela linha dos Shorts). Nunca usa Claude nem o Gemini.
"""
from __future__ import annotations
import json, os, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "saida"


def run(cmd, **kw):
    print("+", " ".join(map(str, cmd)), flush=True)
    subprocess.run(cmd, check=True, cwd=HERE, **kw)


def main():
    lig = json.loads((HERE / "ligado.json").read_text())
    n = next((int(a) for a in sys.argv[1:] if a.isdigit()), 5)
    feitos_l = HERE / "longos.jsonl"
    usados = set()
    if feitos_l.exists():
        for line in feitos_l.read_text().splitlines():
            usados.update(json.loads(line).get("historias", []))
    hist = [f for f in sorted((HERE / "historias").glob("*.json")) if f.name not in usados][-n:]
    if len(hist) < 3:
        print(f"longo: só {len(hist)} histórias novas; precisa de 3"); return
    OUT.mkdir(exist_ok=True)
    env = dict(os.environ, HN_W="1920", HN_H="1080")
    partes, titulos = [], []
    for i, f in enumerate(hist):
        story = json.loads(f.read_text())
        (HERE / "story.json").write_text(json.dumps(story))
        run([sys.executable, "audio.py", story.get("voz", "am_puck"), "1.12"])
        run(["node", "render.mjs", "video", f"/tmp/hn_l{i}.mp4"], env=env)
        run([sys.executable, "mix.py"])
        p = f"/tmp/hn_p{i}.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-i", f"/tmp/hn_l{i}.mp4", "-i", "mix.wav", "-af", "loudnorm=I=-14:TP=-1,aresample=48000",
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-shortest", p])
        partes.append(p); titulos.append(story["title"])
    lista = Path("/tmp/hn_lista.txt"); lista.write_text("".join(f"file '{p}'\n" for p in partes))
    dia = time.strftime("%Y%m%d", time.gmtime())
    mp4 = OUT / f"{dia}-longo.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lista), "-c", "copy", "-movflags", "+faststart", str(mp4)])
    num = (len(feitos_l.read_text().splitlines()) if feitos_l.exists() else 0) + 1
    coisas = [json.loads(f.read_text())["meta"]["thing"] for f in hist]
    meta = {"longo": True, "title": f"{len(hist)} Magical Stories From This Town | Kids Story Compilation #{num}",
            "description": "Stories in this video:\n" + "\n".join(f"- {t}" for t in titulos),
            "tags": ["kids stories", "story compilation", "stories for kids", "animated stories", "bedtime stories", "hoppity nook", *coisas][:12]}
    (OUT / f"{dia}-longo.json").write_text(json.dumps(meta, indent=1))
    vid = None
    if "--publicar" in sys.argv and lig.get("publicar") and lig.get("longo", True):
        sys.path.insert(0, str(HERE)); import publicar as pub
        vid = pub.main(str(mp4), str(OUT / f"{dia}-longo.json"))
    if vid:
      with feitos_l.open("a") as fl:
        fl.write(json.dumps({"id": vid, "title": meta["title"], "historias": [f.name for f in hist], "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}) + "\n")
    print("longo: pronto", mp4.name, vid or "(sem publicar)")


if __name__ == "__main__":
    main()
