"""Autoria compacta de conteúdo -> src/content/<id>.json. Uso: python3 scripts/conteudo/<lote>.py"""
import json, pathlib
from datetime import date

def Q(d, stem, right, rnote, wrongs, why, trap):
    return (d, stem, right, rnote, wrongs, why, trap)

def L(topic, title, objectives, sections, example, pitfalls, summary, src, cards, questions, covers=None, verification="memoria", checked=""):
    return dict(topic=topic, title=title, objectives=objectives, sections=sections, example=example,
                pitfalls=pitfalls, summary=summary, src=src, cards=cards, questions=questions,
                covers=covers or [topic], verification=verification, checked=checked)

def write(sid, sources, lessons):
    out = dict(subjectId=sid, sources=[dict(id=f"{sid}-{k}", title=t, url=u, type=ty) for k, t, u, ty in sources], lessons=[], cards=[], questions=[])
    nq = nc = 0
    for n, l in enumerate(lessons, 1):
        lid = f"{sid}-l{n}"
        out["lessons"].append(dict(id=lid, topicCode=l["topic"], title=l["title"], objectives=l["objectives"],
            sections=[dict(heading=h, body=b) for h, b in l["sections"]], example=dict(title="Exemplo resolvido", body=l["example"]),
            pitfalls=l["pitfalls"], summary=l["summary"], sourceIds=[f"{sid}-{k}" for k in l["src"]], reviewedAt="2026-12-30", verification="memoria"))
        for front, back in l["cards"]:
            nc += 1
            out["cards"].append(dict(id=f"{sid}-c{nc}", lessonId=lid, front=front, back=back))
        for d, stem, right, rnote, wrongs, why, trap in l["questions"]:
            nq += 1
            opts = [w for w, _ in wrongs]; notes = [x for _, x in wrongs]
            pos = (nq * 3) % 5
            opts.insert(pos, right); notes.insert(pos, rnote)
            out["questions"].append(dict(id=f"{sid}-q{nq}", lessonId=lid, origin="original_ai", difficulty=d, stem=stem,
                options=opts, answer=pos, explanation=why, optionNotes=notes, trap=trap))
    pathlib.Path("src/content", sid + ".json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    print(sid, len(out["lessons"]), "aulas", nq, "questões")


def append(sid, sources, lessons):
    """Acrescenta aulas a src/content/<sid>.json sem tocar nas existentes (idempotente pelo título)."""
    path = pathlib.Path("src/content", sid + ".json")
    out = json.loads(path.read_text(encoding="utf8"))
    have = {s["id"] for s in out["sources"]}
    out["sources"] += [dict(id=f"{sid}-{k}", title=t, url=u, type=ty) for k, t, u, ty in sources if f"{sid}-{k}" not in have]
    titles = {l["title"] for l in out["lessons"]}
    num = lambda items: max((int(x["id"].rsplit("-", 1)[1][1:]) for x in items), default=0)
    n, nq, nc, added = num(out["lessons"]), num(out["questions"]), num(out["cards"]), 0
    for l in lessons:
        if l["title"] in titles:
            continue
        n += 1; added += 1
        lid = f"{sid}-l{n}"
        out["lessons"].append(dict(id=lid, topicCode=l["topic"], covers=l["covers"], title=l["title"], objectives=l["objectives"],
            sections=[dict(heading=h, body=b) for h, b in l["sections"]], example=dict(title="Exemplo resolvido", body=l["example"]),
            pitfalls=l["pitfalls"], summary=l["summary"], sourceIds=[f"{sid}-{k}" for k in l["src"]], reviewedAt=date.today().isoformat(),
            verification=l["verification"], **({"checked": l["checked"]} if l["checked"] else {})))
        for front, back in l["cards"]:
            nc += 1
            out["cards"].append(dict(id=f"{sid}-c{nc}", lessonId=lid, front=front, back=back))
        for d, stem, right, rnote, wrongs, why, trap in l["questions"]:
            nq += 1
            opts = [w for w, _ in wrongs]; notes = [x for _, x in wrongs]
            pos = (nq * 3) % 5
            opts.insert(pos, right); notes.insert(pos, rnote)
            out["questions"].append(dict(id=f"{sid}-q{nq}", lessonId=lid, origin="original_ai", difficulty=d, stem=stem,
                options=opts, answer=pos, explanation=why, optionNotes=notes, trap=trap))
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    print(sid, "+", added, "aulas; total", len(out["lessons"]), "aulas", nq, "questões")


def q(d, stem, right, rnote, wrongs, why, trap):
    """wrongs: lista 'alternativa :: por que está errada'."""
    return (d, stem, right, rnote, [tuple(w.split(" :: ", 1)) for w in wrongs], why, trap)


def aprofundar(sid, patches):
    """Acrescenta seções, pegadinhas e cartões a aulas existentes (idempotente pelo título da seção)."""
    path = pathlib.Path("src/content", sid + ".json")
    out = json.loads(path.read_text(encoding="utf8"))
    by = {l["id"]: l for l in out["lessons"]}
    nc = max(int(c["id"].rsplit("-c", 1)[1]) for c in out["cards"])
    done = 0
    for num, p in patches.items():
        l = by[f"{sid}-l{num}"]
        have = {s["heading"] for s in l["sections"]}
        new = [dict(heading=h, body=b) for h, b in p["sections"] if h not in have]
        if not new:
            continue
        done += 1
        l["sections"] += new
        l["pitfalls"] += [x for x in p.get("pitfalls", []) if x not in l["pitfalls"]]
        fronts = {c["front"] for c in out["cards"]}
        for front, back in p.get("cards", []):
            if front not in fronts:
                nc += 1
                out["cards"].append(dict(id=f"{sid}-c{nc}", lessonId=l["id"], front=front, back=back))
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    print(sid, done, "aulas aprofundadas")


def P(*sections, pitfalls=(), cards=()):
    return dict(sections=list(sections), pitfalls=list(pitfalls), cards=list(cards))
