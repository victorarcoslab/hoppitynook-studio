"""Roteirista do Hoppity Nook: o Gemini escreve uma história nova no molde "In this town..." (48 falas, uma por tomada).

    python motor/gerar.py            -> grava motor/story.json (falas, visual sorteado, título, descrição)
Nunca usa Claude. O visual (objeto, estação, lugar, roupas) é sorteado aqui; o texto vem do Gemini e é validado.
"""
from __future__ import annotations
import json, random, re, time
from pathlib import Path
from llm import ask_json, LLMError

HERE = Path(__file__).resolve().parent
SLOTS = json.loads((HERE / "slots.json").read_text())
FEITOS = HERE / "feitos.json"

THINGS = {  # objeto: como o Gemini deve chamar
    "balloon": "balloon", "bubble": "soap bubble", "star": "glowing star", "cloud": "little cloud",
    "lantern": "paper lantern", "kite": "kite", "butterfly": "butterfly", "bird": "little bird"}
PLACES = {"tower": "the old clock tower", "tree": "the giant oak tree", "rock": "Flagpole Rock, the tall rock at the edge of town"}
SEASONS = {"summer": "a sunny summer day", "autumn": "a golden autumn day", "winter": "a snowy winter day", "candy": "a bright spring day"}
TRIGGERS = ["wish", "promise", "compliment", "thank-you", "sorry (apology)", "joke", "brag", "excuse", "question", "rhyme",
            "worry", "dream told out loud", "good idea", "fib (white lie)", "hello", "song hummed out loud", "'I can't'", "guess",
            "complaint", "dare", "cheer", "goodnight", "nickname", "wild story", "'please'", "'why?'", "secret hope", "'I'm bored'"]
PRINTS = ["zip", "star", "planet", "plaid", "stripes", "heart", "plain"]
SHIRTS = ["#ffc928", "#b04cf0", "#2aa8f0", "#ff6f4a", "#39c98a", "#ff6fae", "#3d5be0", "#f2f2f2", "#e04848", "#20b8b0"]
HAIRC = ["#6b4a2e", "#1a1a1f", "#e8742a", "#f0d060", "#3a2a20", "#8a3f20", "#c9a070"]
SKINS = ["#f7d2ab", "#f7d2ab", "#e6b88a", "#c98f62", "#9a6a44"]
PETS = ["#fbfbfb", "#f2a65a", "#b9bcc6", "#3a3a44", "#f5e2b8"]
NAMES_F = ["Pip", "Lulu", "Mabel", "Dot", "Nell", "Tilly", "Juno", "Wren", "Posy", "Bea", "Kiki", "Zuzu"]
NAMES_M = ["Milo", "Otto", "Gus", "Finn", "Teddy", "Bo", "Ziggy", "Remy", "Hank", "Ollie", "Koa", "Jax"]


def look(rng, girl: bool, small: bool) -> dict:
    d = {"shirt": rng.choice(SHIRTS), "print": rng.choice(PRINTS), "accent": rng.choice(["#ffffff", "#ffe14d", "#222222"]),
         "hair": rng.choice(["pig", "long", "bun", "curly"] if girl else ["messy", "swoop", "flat", "curly"]),
         "hairCol": rng.choice(HAIRC), "skin": rng.choice(SKINS), "pants": rng.choice(["#31466e", "#3a5a9a", "#2a3550", "#4a4a55"]),
         "short": rng.random() < .5, "shoe": rng.choice(["#f4f4f4", "#222222", "#ff5fa2", "#e04848"])}
    if small:
        d["scale"] = .74
    return d


def sortear(feitos: list) -> dict:
    rng = random.Random(time.time_ns())
    usados = [f.get("combo") for f in feitos[-40:]]
    trig_usados = [f.get("trigger") for f in feitos[-(len(TRIGGERS) - 4):]]
    ultimo = feitos[-1].get("thing") if feitos else "balloon"
    thing, trig = "bubble", "promise"
    for _ in range(300):
        thing, trig = rng.choice(list(THINGS)), rng.choice(TRIGGERS)
        if trig not in trig_usados and f"{trig}>{thing}" not in usados and thing != ultimo:
            break
    hero_girl, friend_girl = rng.random() < .5, rng.random() < .5
    hero, friend = look(rng, hero_girl, False), look(rng, friend_girl, True)
    while friend["shirt"] == hero["shirt"]:
        friend["shirt"] = rng.choice(SHIRTS)
    rel = rng.choice(["little sister", "best friend", "little cousin"] if friend_girl else ["little brother", "best friend", "little cousin"])
    recent = [f.get("friend") for f in feitos[-10:]]
    name = rng.choice([n for n in (NAMES_F if friend_girl else NAMES_M) if n not in recent])
    colors = ["#ff3b4e", "#ffd23f", "#3f9cf5", "#39d98a", "#ff7fd1", "#ff8a3d", "#9b6bff"]
    rng.shuffle(colors)
    return {"thing": thing, "trigger": trig, "place": rng.choice(list(PLACES)), "season": rng.choice(list(SEASONS)),
            "hero_girl": hero_girl, "friend_girl": friend_girl, "rel": rel, "friend": name,
            "cfg": {"hero": hero, "friend": friend, "pet": rng.choice(PETS), "colors": colors}}


SYSTEM = """You write short narrated stories for a kids' YouTube Shorts channel (ages 5-10). Every story uses the same proven mold:
"In this town, every <spoken thing> turns into a <object>" -> how the rule works -> a funny school anecdote -> nobody dares do it ->
the narrator (a kid, first person) is the one who never does it -> the narrator's small friend does it all day -> the friend gets stuck
high up -> the adults can't help -> the narrator uses the rule: two silly small tries fail -> the narrator finally says the one big,
honest, heartfelt thing they never dared say -> a giant object appears and carries them up -> sweet reply from the friend -> a second
giant object -> they float home -> a final joke about the kitten.
The video is already animated: each line is spoken over one fixed shot. You get the list of shots; write exactly one line per shot that
matches what the shot shows. Warm, funny, simple words, fast pace. Kind and safe for small children: nobody gets hurt, no insults stronger
than 'silly' or 'goofball', no romance, no brands, no real people. Never copy an existing story."""


def pedir(s: dict, feitos: list, erro: str = "") -> dict:
    thing, place = THINGS[s["thing"]], PLACES[s["place"]]
    tabela = "\n".join(f'{i + 1}. SHOT: {v.replace("THINGS", thing + "s").replace("THING", thing).replace("PLACE", place)}\n   EXAMPLE (another story): {ex}'
                       for i, (v, ex) in enumerate(SLOTS))
    user = f"""Write a NEW story.
- Spoken thing that triggers the magic: {s['trigger']}
- It turns into: a {thing} (it floats; it is tied to your hand by a string and pulls you)
- Narrator: a {'girl' if s['hero_girl'] else 'boy'} (first person, never named)
- Friend: {s['friend']}, the narrator's {s['rel']} ({'she' if s['friend_girl'] else 'he'} is small); {s['friend']} owns a kitten
- Where the friend gets stuck: on top of {place}
- Weather: {s['season']}

Rules for the 48 lines:
- Line N is spoken over shot N. Keep each line as short as its example (same rhythm, never more than 3 words longer). Total 200 to 225 words.
- Consecutive lines join into sentences exactly like the examples do; end sentences with . ! or ?
- Mark the ONE strongest word or two of each line with *asterisks* (they are shown in capitals).
- Lines 28, 31, 37 and 43 are things a character shouts or says: put them in "double quotes". 28 and 31 are small silly {s['trigger']}s; 37 is
  the narrator's big heartfelt one about {s['friend']}; 43 is {s['friend']}'s warm, funny answer.
- The size of the {thing} always matches how big / honest the {s['trigger']} was.
- Line 1 must be exactly: In this *town*,
- Do not reuse these recent ideas: {json.dumps([f.get('title') for f in feitos[-25:]])}
{('- Your previous answer was rejected: ' + erro) if erro else ''}
SHOTS:
{tabela}

Answer with JSON only:
{{"lines": [48 strings], "title": "YouTube title, 35-58 characters, in the style 'In This Town, Every Wish Turns Into a BALLOON' (one word in capitals)",
 "description": "2 short sentences teasing the story, no spoilers", "tags": [8 short lowercase tags]}}"""
    return ask_json(SYSTEM, user, temperature=1.0)


BAD = re.compile(r"\b(kill|dead|die[sd]?|blood|gun|stupid|idiot|hate|kiss|crush|sexy|beer|wine|drunk|damn|hell)\b", re.I)


def validar(d: dict, s: dict) -> str:
    L = d.get("lines") if isinstance(d, dict) else None
    if not isinstance(L, list) or len(L) != len(SLOTS) or not all(isinstance(x, str) and x.strip() for x in L):
        return f"need exactly {len(SLOTS)} non-empty lines"
    n = sum(len(x.replace("*", "").split()) for x in L)
    if not 185 <= n <= 240:
        return f"total words {n}, must be 200-225"
    for i, x in enumerate(L):
        w, ex = len(x.split()), len(SLOTS[i][1].split())
        if w > ex + 4:
            return f"line {i + 1} too long ({w} words; example has {ex})"
        if x.count("*") % 2:
            return f"line {i + 1} has an unclosed *"
    m = BAD.search(" ".join(L))
    if m:
        return "contains a word not suitable for small children: " + m.group(0)
    if s["friend"] not in " ".join(L):
        return f"the friend {s['friend']} is never named"
    for i in (27, 30, 36, 42):
        if L[i].count('"') < 2:
            return f"line {i + 1} must be in double quotes"
    if not 20 <= len(d.get("title", "")) <= 70:
        return "title must have 35-58 characters"
    return ""


def main():
    feitos = json.loads(FEITOS.read_text()) if FEITOS.exists() else []
    s = sortear(feitos); erro = ""; d = None
    for tent in range(6):
        try:
            d = pedir(s, feitos, erro)
        except LLMError as e:
            print("gerar: LLM falhou:", str(e)[:300]); d = None; time.sleep(20); continue
        erro = validar(d, s)
        if not erro:
            break
        print(f"gerar: tentativa {tent + 1} reprovada: {erro}"); d = None
    if not d:
        raise SystemExit("gerar: nenhuma história válida")
    lines = [re.sub(r"\s+", " ", x.strip()) for x in d["lines"]]
    lines[0] = "In this *town*,"
    cfg = dict(s["cfg"], thing=s["thing"], place=s["place"], season=s["season"])
    story = {"says": lines, "names": [s["friend"]], "cfg": cfg, "voz": "af_heart" if s["hero_girl"] else "am_puck",
             "title": d["title"].strip(), "description": str(d.get("description", "")).strip(), "tags": d.get("tags", []),
             "meta": {k: s[k] for k in ("thing", "trigger", "place", "season", "friend", "rel")}}
    (HERE / "story.json").write_text(json.dumps(story, indent=1, ensure_ascii=False))
    print("gerar:", story["title"], "|", s["trigger"], ">", s["thing"], "|", sum(len(x.split()) for x in lines), "palavras")


if __name__ == "__main__":
    main()
