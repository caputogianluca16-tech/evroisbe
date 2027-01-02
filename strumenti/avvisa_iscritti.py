#!/usr/bin/env python3
"""Avvisa gli iscritti alla mailing list (Buttondown) quando il sito cambia.

Parte da solo a ogni salvataggio di contenuti/lavori.json o contenuti/avviso.json:
  - un lavoro diventa visibile per la prima volta  -> mail «Nuovo lavoro: …»
  - cambia il testo di «Avviso agli iscritti»       -> mail con quel testo
Correzioni, foto cambiate, titoli ritoccati e lavori spostati non mandano niente.

La mail viene programmata un'ora dopo il salvataggio: in quell'ora la si può
correggere o cancellare da buttondown.com/emails.

Serve il segreto BUTTONDOWN_API_KEY nel repository. Senza, non fa nulla.
Prova a vuoto:  python3 strumenti/avvisa_iscritti.py <commit-di-prima> --prova
"""
import datetime
import json
import os
import re
import subprocess
import sys
import unicodedata
import urllib.error
import urllib.request

SITO = "https://evroisbe.com"
API = "https://api.buttondown.com/v1/emails"
RITARDO = datetime.timedelta(hours=1)
LAVORI, AVVISO = "contenuti/lavori.json", "contenuti/avviso.json"


def testo(v):
    return v.strip() if isinstance(v, str) else ""


def prima(commit, percorso):
    """Il file com'era al commit indicato; None se non c'era o non si può leggere."""
    if not commit or not commit.strip("0"):
        return None
    r = subprocess.run(["git", "show", f"{commit}:{percorso}"], capture_output=True, text=True, encoding="utf-8")
    return json.loads(r.stdout) if r.returncode == 0 else None


def adesso(percorso):
    try:
        with open(percorso, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return None


def slug(s):
    s = unicodedata.normalize("NFD", testo(s).lower())
    s = re.sub("[\u0300-\u036f]", "", s)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "lavoro"


def indirizzi(progetti):
    """Gli stessi indirizzi che calcola assets/app.js."""
    with open("index.html", encoding="utf-8") as f:
        usati = set(re.findall(r'\sid="([^"]+)"', f.read()))
    fuori = {}
    for i, p in enumerate(progetti):
        if p.get("nascosto") is True:
            continue
        s = slug(p.get("titolo"))
        if s in usati or s == "top":
            s = "lavoro-" + s
        base, n = s, 2
        while s in usati:
            s, n = f"{base}-{n}", n + 1
        usati.add(s)
        fuori[i] = s
    return fuori


def nuovi(vecchio, nuovo):
    """I lavori visibili adesso che prima non si vedevano."""
    if not vecchio or not nuovo:
        return []
    visti = [p for p in vecchio.get("progetti", []) if p.get("nascosto") is not True]
    titoli = {slug(p.get("titolo")) for p in visti}
    copertine = {testo(p.get("copertina")) for p in visti} - {""}
    ind = indirizzi(nuovo.get("progetti", []))
    return [
        (p, ind[i])
        for i, p in enumerate(nuovo.get("progetti", []))
        if i in ind and testo(p.get("titolo"))
        and slug(p["titolo"]) not in titoli and testo(p.get("copertina")) not in copertine
    ]


def assoluto(u):
    u = testo(u)
    if not u:
        return ""
    return u if re.match(r"https?://", u) else SITO + "/" + urllib.request.quote(u.lstrip("/"))


PIEDE = (
    "\n\n---\n\n*Questa mail parte in automatico da [evroisbe.com](" + SITO + ") quando c'è qualcosa di nuovo.*  \n"
    "*This email is sent automatically by [evroisbe.com](" + SITO + ") when something new comes out.*"
)


def mail_lavoro(p, ind):
    titolo, en = testo(p["titolo"]), p.get("en") or {}
    titolo_en = testo(en.get("titolo")) or titolo
    url = f"{SITO}/#{ind}"
    c = assoluto(p.get("copertina"))
    righe = [f"# {titolo}"]
    if c:
        righe.append(f"[![{titolo}]({c})]({url})")
    if testo(p.get("breve")):
        righe.append(testo(p["breve"]))
    righe.append(f"[Guarda il lavoro]({url})")
    righe.append("---")
    righe.append(f"**{titolo_en}**" + (f"  \n{testo(en.get('breve'))}" if testo(en.get("breve")) else ""))
    righe.append(f"[See the work]({url})")
    return {"subject": f"Nuovo lavoro: {titolo}", "body": "\n\n".join(righe) + PIEDE}


def mail_avviso(vecchio, nuovo):
    if not nuovo or not testo(nuovo.get("testo")):
        return None
    if vecchio and testo(vecchio.get("testo")) == testo(nuovo.get("testo")):
        return None
    url = assoluto(nuovo.get("link")) or SITO
    righe = [testo(nuovo["testo"]), f"[Vai al sito]({url})"]
    if testo(nuovo.get("testo_en")):
        righe += ["---", testo(nuovo["testo_en"]), f"[Go to the website]({url})"]
    return {"subject": testo(nuovo.get("oggetto")) or "Novità su evroisbe.com", "body": "\n\n".join(righe) + PIEDE}


def manda(mail, chiave):
    quando = datetime.datetime.now(datetime.timezone.utc) + RITARDO
    dati = dict(mail, status="scheduled", publish_date=quando.strftime("%Y-%m-%dT%H:%M:%SZ"))
    r = urllib.request.Request(
        API, data=json.dumps(dati).encode("utf-8"), method="POST",
        headers={"Authorization": "Token " + chiave, "Content-Type": "application/json",
                 "X-Buttondown-Live-Dangerously": "true", "User-Agent": "evroisbe.com"})
    try:
        with urllib.request.urlopen(r, timeout=40) as risposta:
            print(f"Programmata: «{mail['subject']}», parte alle {quando:%H:%M} UTC ({risposta.status}).")
    except urllib.error.HTTPError as e:
        print(f"::error::Buttondown ha risposto {e.code} a «{mail['subject']}»: {e.read().decode('utf-8', 'replace')[:400]}")
        return False
    return True


def main():
    argomenti = [a for a in sys.argv[1:] if not a.startswith("--")]
    commit = argomenti[0] if argomenti else os.environ.get("PRIMA", "")
    mail = [mail_lavoro(p, ind) for p, ind in nuovi(prima(commit, LAVORI), adesso(LAVORI))]
    avviso = mail_avviso(prima(commit, AVVISO), adesso(AVVISO))
    if avviso:
        mail.append(avviso)
    if not mail:
        print("Niente di nuovo da raccontare: nessuna mail.")
        return 0
    if "--prova" in sys.argv:
        for m in mail:
            print("=" * 60, "\nOGGETTO:", m["subject"], "\n")
            print(m["body"], "\n")
        return 0
    if len(mail) > 3:
        print("::error::Più di tre novità in un salvataggio solo: per prudenza non mando nulla.")
        return 1
    chiave = os.environ.get("BUTTONDOWN_API_KEY", "").strip()
    if not chiave:
        print("::notice::Manca il segreto BUTTONDOWN_API_KEY: la mailing list non è ancora collegata, nessuna mail.")
        return 0
    return 0 if all([manda(m, chiave) for m in mail]) else 1


if __name__ == "__main__":
    sys.exit(main())
