"""Autoria compacta de conteúdo -> src/content/<id>.json. Uso: python3 scripts/conteudo/<lote>.py"""
import json, pathlib

def Q(d, stem, right, rnote, wrongs, why, trap):
    return (d, stem, right, rnote, wrongs, why, trap)

def L(topic, title, objectives, sections, example, pitfalls, summary, src, cards, questions):
    return dict(topic=topic, title=title, objectives=objectives, sections=sections, example=example,
                pitfalls=pitfalls, summary=summary, src=src, cards=cards, questions=questions)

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
