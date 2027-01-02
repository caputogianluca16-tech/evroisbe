#!/usr/bin/env python3
"""Traduzioni del sito (francese, spagnolo, tedesco).

I testi stanno in strumenti/lingue/<lingua>.txt; questo programma li trasforma nei file
contenuti/lingue/<lingua>.json che il sito legge, e dice che cosa manca o è da rivedere
perché nel frattempo l'italiano è cambiato. L'inglese sta invece nel pannello, accanto all'italiano.

    python3 strumenti/lingue.py            costruisce i file e controlla
    python3 strumenti/lingue.py --rivisto  come sopra, e segna come riviste tutte le traduzioni
"""
import hashlib, json, os, re, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINGUE = ["fr", "es", "de"]
CAMPI = ["titolo", "breve", "testo", "tecnica", "luogo", "crediti", "didascalie"]
IMPRONTE = os.path.join(R, "strumenti", "lingue", "impronte.json")


def leggi(f):
    with open(f, encoding="utf8") as h:
        return json.load(h)


def blocchi(percorso):
    out, qui, campo, testo = {}, None, None, []
    for riga in open(percorso, encoding="utf8").read().split("\n"):
        if campo is not None:
            if riga.strip() == "~~":
                qui[campo] = "\n".join(testo).strip()
                campo = None
            else:
                testo.append(riga)
        elif riga.startswith("[") and riga.rstrip().endswith("]"):
            qui = out.setdefault(riga.strip()[1:-1], {})
        elif riga.startswith("~"):
            campo, testo = riga[1:].strip(), []
        elif " =" in riga:
            k, v = riga.split(" =", 1)
            qui[k.strip()] = (v[1:] if v.startswith(" ") else v).replace("\\n", "\n")
    return out


def rifinisci(s, l):
    """in francese lo spazio prima di : ; ? ! » e dopo « non va mai a capo"""
    if l != "fr":
        return s
    s = re.sub(r" ([:;?!»%])", "\u00a0\\1", s)
    return s.replace("« ", "«\u00a0")


def impronta(s):
    return hashlib.sha1(json.dumps(s, ensure_ascii=False).encode()).hexdigest()[:10]


def main():
    prof = leggi(os.path.join(R, "contenuti/profilo.json"))
    lav = [p for p in leggi(os.path.join(R, "contenuti/lavori.json"))["progetti"]]
    cv = leggi(os.path.join(R, "contenuti/curriculum.json"))["curriculum"]
    ora = {"about": impronta(prof["about"])}
    for p in lav:
        for c in CAMPI:
            if p.get(c):
                ora[p["titolo"] + "/" + c] = impronta(p[c])
    prima = leggi(IMPRONTE) if os.path.exists(IMPRONTE) else ora
    cambiati = [k for k in ora if prima.get(k) not in (None, ora[k])]
    for l in LINGUE:
        b = blocchi(os.path.join(R, "strumenti/lingue", l + ".txt"))
        b = {k: {a: rifinisci(v, l) for a, v in x.items()} for k, x in b.items()}
        manca = []
        out = {"ui": b["ui"], "profilo": dict(b["profilo"]), "categorie": b["categorie"], "lavori": {}, "sezioni": {}, "voci": {}}
        pdf = "/cv/gianluca-caputo-cv-%s.pdf" % l
        if os.path.exists(R + pdf):
            out["profilo"]["cv"] = pdf
        for p in lav:
            x = b.get("lavoro " + p["titolo"])
            if not x:
                if not p.get("nascosto"):
                    manca.append(p["titolo"])
                continue
            o = {}
            for k, v in x.items():
                m = re.match(r"(video|libri)\.(\d+)\.(\w+)$", k)
                if m:
                    L = o.setdefault(m[1], [])
                    while len(L) <= int(m[2]):
                        L.append({})
                    L[int(m[2])][m[3]] = v
                elif k == "scarica.testo":
                    o["scarica"] = {"testo": v}
                else:
                    o[k] = v
            for c in CAMPI:
                if p.get(c) and not o.get(c) and not (c == "titolo"):
                    manca.append(p["titolo"] + "/" + c)
            out["lavori"][p["titolo"]] = o
        # le voci del curriculum si riconoscono dal testo italiano: se cambia, il sito torna all'inglese
        c = b["curriculum"]
        nomi = [s["sezione"] for s in cv]
        for i, s in enumerate(cv):
            if "s%d" % i in c:
                out["sezioni"][s["sezione"]] = c["s%d" % i]
            else:
                manca.append("curriculum: " + s["sezione"])
            for j, v in enumerate(s["voci"]):
                k = "v%d.%d" % (i, j)
                if k in c:
                    out["voci"][v["testo"].strip()] = c[k]
                else:
                    manca.append("curriculum: " + v["testo"].split("\n")[0])
        with open(os.path.join(R, "contenuti/lingue", l + ".json"), "w", encoding="utf8") as h:
            json.dump(out, h, ensure_ascii=False, separators=(",", ":"))
        print(l, "%d lavori, %d KB" % (len(out["lavori"]), os.path.getsize(os.path.join(R, "contenuti/lingue", l + ".json")) // 1024), "| manca:", manca or "niente")
    print("da rivedere perché l'italiano è cambiato:", cambiati or "niente")
    if "--rivisto" in sys.argv or not os.path.exists(IMPRONTE):
        with open(IMPRONTE, "w", encoding="utf8") as h:
            json.dump(ora, h, ensure_ascii=False, indent=1, sort_keys=True)


main()
