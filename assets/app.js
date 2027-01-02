/* EVROISBE — costruisce le pagine leggendo i file in contenuti/
   (profilo.json, lavori.json, curriculum.json), che si modificano dal pannello in /admin.
   Non serve modificare questo file per aggiornare il sito.
   Il sito è in italiano e in inglese. I testi inglesi dei contenuti stanno nei campi «en»
   (oppure con «_en» in fondo al nome): se mancano, anche in inglese si vede il testo italiano. */
(function () {
  "use strict";

  function $(sel, radice) { return (radice || document).querySelector(sel); }
  function $$(sel, radice) { return Array.prototype.slice.call((radice || document).querySelectorAll(sel)); }

  function el(tag, attr, figli) {
    var n = document.createElement(tag);
    if (attr) {
      Object.keys(attr).forEach(function (k) {
        var v = attr[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") n.className = v;
        else if (k === "text") n.textContent = v;
        else if (k.indexOf("on") === 0) n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? "" : v);
      });
    }
    (figli || []).forEach(function (f) {
      if (f === null || f === undefined || f === "") return;
      n.appendChild(typeof f === "string" ? document.createTextNode(f) : f);
    });
    return n;
  }

  function testo(v) { return v === null || v === undefined ? "" : String(v).trim(); }
  /* Un testo può essere un elenco oppure un blocco unico,
     con una riga vuota fra un paragrafo e l'altro. */
  function lista(v) {
    if (Array.isArray(v)) return v.map(testo).filter(Boolean);
    return testo(v).split(/\n\s*\n/).map(testo).filter(Boolean);
  }
  /* Il pannello scrive i percorsi con la barra iniziale ("/immagini/..."):
     li rendo relativi, così il sito funziona anche dentro una sottocartella. */
  function relativo(v) {
    var p = testo(v);
    return /^\/(?!\/)/.test(p) ? p.slice(1) : p;
  }

  var radice = document.documentElement;
  var calma = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- italiano e inglese ----------
     La prima volta vale la lingua del browser (italiano se è italiano, altrimenti inglese);
     poi resta quella scelta col bottone. Con ?lang=en nell'indirizzo si apre in inglese. */
  var TESTI = {
    it: {
      salta: "vai ai lavori", bozza: "Contenuti di esempio",
      sezioni: "Sezioni", indice: "Indice del sito",
      portfolio: "portfolio", about: "about", curriculum: "curriculum", contatti: "contatti",
      filtra: "Filtra i lavori per categoria", tutti: "tutti",
      ritratto: "Ritratto di {n}, a retino", parole: "luce, errore, corpo", condizione_luce: "la luce costruisce l'immagine", condizione_errore: "l'errore la altera", condizione_corpo: "il corpo le sta davanti", apriIndice: "Apri l'indice", chiudiIndice: "Chiudi l'indice",
      scaricaCv: "scarica il cv (pdf)", scaricaCvBreve: "scarica il cv (pdf)",
      copia: "copia", copiato: "copiato", tornaSu: "torna su",
      immaginiLavoro: "Immagini del lavoro", chiudi: "chiudi", immPrec: "Immagine precedente", immSucc: "Immagine successiva",
      scuro: "scuro", chiaro: "chiaro", aScuro: "Passa alla modalità scura", aChiaro: "Passa alla modalità chiara",
      linguaAria: "Read in English",
      senzaTitolo: "Senza titolo", nonTrovata: "immagine non trovata",
      vuoto: "Ancora nessun lavoro. Aggiungine uno dal pannello, nella sezione Lavori.",
      anno: "anno", categoria: "categoria", tecnica: "tecnica", luogo: "luogo", crediti: "crediti",
      tornaPortfolio: "torna al portfolio", lavoroNdiM: "lavoro {n} di {m}", altri: "Altri lavori",
      precedente: "precedente", successivo: "successivo",
      riproduci: "Riproduci il video", video: "Video",
      videoNonTrovato: "Video non trovato: {src}. Controlla il lavoro nel pannello.",
      nonRiproduce: "Questo browser non riesce a riprodurre il video. ", apriFile: "Apri il file", apriSu: "apri su {fonte}",
      linkVideo: "Questo link video non è riconosciuto: «{src}». Usa il link di condivisione di Google Drive, un file .mp4, oppure un link YouTube o Vimeo.",
      immagine: "immagine", apriImmagine: "Apri l'immagine {n} di {m}", scarica: "scarica (pdf)",
      copertina: "copertina", pagina: "pagina", pagPrec: "Pagina precedente", pagSucc: "Pagina successiva",
      vaiPagina: "Vai alla pagina", libro: "Libro da sfogliare", apriLibro: "apri il libro", di: "di",
      vediProgetto: "vedi il progetto →",
      listaTitolo: "resta aggiornato", listaNota: "Una mail quando pubblico un lavoro nuovo o cambia il sito. Nient'altro.", listaEtichetta: "la tua email", listaInvia: "iscriviti",
      listaPiede: "Ti arriva una mail per confermare e ti cancelli quando vuoi. L'indirizzo lo custodisce Buttondown e serve solo a questo.", listaFatto: "Quasi fatto: apri la mail che ti è appena arrivata e conferma.",
      descrizione: "Gianluca Caputo (EVROISBE), digital & media artist. Installazioni interattive, creative coding, video, grafica e fotografia."
    },
    en: {
      salta: "skip to works", bozza: "Sample content",
      sezioni: "Sections", indice: "Site index",
      portfolio: "portfolio", about: "about", curriculum: "cv", contatti: "contact",
      filtra: "Filter works by category", tutti: "all",
      ritratto: "Halftone portrait of {n}", parole: "light, error, body", condizione_luce: "light builds the image", condizione_errore: "error alters it", condizione_corpo: "the body stands before it", apriIndice: "Open the index", chiudiIndice: "Close the index",
      scaricaCv: "download cv (pdf)", scaricaCvBreve: "download cv (pdf)",
      copia: "copy", copiato: "copied", tornaSu: "back to top",
      immaginiLavoro: "Work images", chiudi: "close", immPrec: "Previous image", immSucc: "Next image",
      scuro: "dark", chiaro: "light", aScuro: "Switch to dark mode", aChiaro: "Switch to light mode",
      linguaAria: "Leggi in italiano",
      senzaTitolo: "Untitled", nonTrovata: "image not found",
      vuoto: "No works yet.",
      anno: "year", categoria: "category", tecnica: "medium", luogo: "location", crediti: "credits",
      tornaPortfolio: "back to portfolio", lavoroNdiM: "work {n} of {m}", altri: "Other works",
      precedente: "previous", successivo: "next",
      riproduci: "Play the video", video: "Video",
      videoNonTrovato: "Video not found: {src}.",
      nonRiproduce: "This browser can't play the video. ", apriFile: "Open the file", apriSu: "open on {fonte}",
      linkVideo: "This video link isn't recognised: “{src}”.",
      immagine: "image", apriImmagine: "Open image {n} of {m}", scarica: "download (pdf)",
      copertina: "cover", pagina: "page", pagPrec: "Previous page", pagSucc: "Next page",
      vaiPagina: "Go to page", libro: "Book to leaf through", apriLibro: "open the book", di: "of",
      vediProgetto: "see the project →",
      listaTitolo: "stay in touch", listaNota: "One email when I publish a new work or the site changes. Nothing else.", listaEtichetta: "your email", listaInvia: "subscribe",
      listaPiede: "You will get an email to confirm, and you can unsubscribe whenever you like. Your address is kept by Buttondown and used only for this.", listaFatto: "Almost there: open the email you just received and confirm.",
      descrizione: "Gianluca Caputo (EVROISBE), digital & media artist. Interactive installations, creative coding, video, graphic design and photography."
    }
  };
  var LINGUA_CHIAVE = "evroisbe-lingua";
  function linguaIniziale() {
    var q = (location.search.match(/[?&](?:lang|lingua)=(it|en)\b/i) || [])[1];
    if (q) {
      q = q.toLowerCase();
      try { localStorage.setItem(LINGUA_CHIAVE, q); } catch (e) { /* va bene lo stesso */ }
      return q;
    }
    try { var s = localStorage.getItem(LINGUA_CHIAVE); if (s === "it" || s === "en") return s; } catch (e) { /* niente */ }
    var l = (navigator.languages && navigator.languages[0]) || navigator.language || "it";
    return /^it\b/i.test(l) ? "it" : "en";
  }
  var LINGUA = linguaIniziale();

  function t(chiave, valori) {
    var s = TESTI[LINGUA][chiave];
    if (s === undefined) s = TESTI.it[chiave];
    if (s === undefined) s = chiave;
    if (valori) s = s.replace(/\{(\w+)\}/g, function (m, k) { return valori[k] !== undefined ? String(valori[k]) : m; });
    return s;
  }
  /* il testo inglese di un campo, se c'è; altrimenti quello italiano */
  function pieno(v) {
    if (Array.isArray(v)) return v.some(function (x) { return !!testo(x); });
    return !!testo(v);
  }
  function trad(o, campo) {
    if (!o || typeof o !== "object") return undefined;
    if (LINGUA === "en") {
      var v = o.en && typeof o.en === "object" ? o.en[campo] : undefined;
      if (!pieno(v)) v = o[campo + "_en"];
      if (pieno(v)) return v;
    }
    return o[campo];
  }

  /* i testi fissi della pagina: data-t per il testo, data-t-aria per l'etichetta */
  function testiStatici() {
    radice.lang = LINGUA;
    $$("[data-t]").forEach(function (n) { n.textContent = t(n.getAttribute("data-t")); });
    $$("[data-t-aria]").forEach(function (n) { n.setAttribute("aria-label", t(n.getAttribute("data-t-aria"))); });
    var m = $('meta[name="description"]');
    if (m) m.setAttribute("content", t("descrizione"));
  }
  function mostraLingua() {
    $$("[data-lingua-bottone]").forEach(function (b) {
      $$("[data-l]", b).forEach(function (s) {
        s.classList.toggle("lingua__voce--attiva", s.getAttribute("data-l") === LINGUA);
      });
      b.setAttribute("aria-label", t("linguaAria"));
    });
  }
  var alCambioLingua = function () {};
  function cambiaLingua(nuova) {
    if (nuova === LINGUA || !TESTI[nuova]) return;
    LINGUA = nuova;
    try { localStorage.setItem(LINGUA_CHIAVE, nuova); } catch (e) { /* va bene lo stesso */ }
    testiStatici();
    mostraLingua();
    mostraTema();
    alCambioLingua();
  }

  /* ---------- modalità chiara e scura ----------
     Chi guarda può scegliere; la scelta resta in questo browser.
     Senza una scelta vale quella del telefono o del computer. */
  var TEMA_CHIAVE = "evroisbe-tema";
  var sistemaScuro = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function temaAttuale() {
    var v = radice.getAttribute("data-tema");
    if (v === "scuro" || v === "chiaro") return v;
    return sistemaScuro && sistemaScuro.matches ? "scuro" : "chiaro";
  }
  function mostraTema() {
    var scuro = temaAttuale() === "scuro";
    $$("[data-tema-bottone]").forEach(function (b) {
      var s = $(".tema__testo", b);
      if (s) s.textContent = t(scuro ? "chiaro" : "scuro");
      b.setAttribute("aria-label", t(scuro ? "aChiaro" : "aScuro"));
    });
    /* il colore della barra del browser sul telefono segue la modalità */
    $$('meta[name="theme-color"]').forEach(function (m) { m.setAttribute("content", scuro ? "#0B0B0A" : "#EBEBE9"); });
  }
  function preparaComandi() {
    $$("[data-tema-bottone]").forEach(function (b) {
      b.addEventListener("click", function () {
        var nuovo = temaAttuale() === "scuro" ? "chiaro" : "scuro";
        radice.setAttribute("data-tema", nuovo);
        try { localStorage.setItem(TEMA_CHIAVE, nuovo); } catch (e) { /* va bene lo stesso */ }
        mostraTema();
      });
    });
    if (sistemaScuro) {
      var cambia = function () { mostraTema(); };
      if (sistemaScuro.addEventListener) sistemaScuro.addEventListener("change", cambia);
      else if (sistemaScuro.addListener) sistemaScuro.addListener(cambia);
    }
    $$("[data-lingua-bottone]").forEach(function (b) {
      b.addEventListener("click", function () { cambiaLingua(LINGUA === "it" ? "en" : "it"); });
    });
  }

  /* i testi fissi e i bottoni funzionano subito, prima che arrivino i contenuti */
  testiStatici();
  mostraLingua();
  mostraTema();
  preparaComandi();

  /* ---------- avviso se i contenuti non si leggono ---------- */
  function avviso(titolo, righe) {
    var box = el("div", { class: "errore pagina", role: "alert" }, [
      el("div", { class: "errore__box" }, [el("strong", { text: titolo })].concat(
        righe.map(function (r) { return el("p", { text: r }); })
      ))
    ]);
    radice.classList.remove("inizio");
    document.body.insertBefore(box, document.body.firstChild);
  }

  /* ---------- caricamento dei contenuti ---------- */
  var FILE_CONTENUTI = ["contenuti/profilo.json", "contenuti/lavori.json", "contenuti/curriculum.json"];

  function carica() {
    if (window.SITO && typeof window.SITO === "object") { avvia(window.SITO); return; }
    if (location.protocol === "file:" || !window.fetch || !window.Promise) {
      avviso("Il sito si vede solo online", [
        "Aperto dal Mac con un doppio clic, il browser non lascia leggere i file dei contenuti.",
        "Guardalo al suo indirizzo internet; per modificarlo usa il pannello, all'indirizzo del sito seguito da /admin."
      ]);
      return;
    }
    Promise.all(FILE_CONTENUTI.map(function (f) {
      return fetch(f, { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("Non trovo il file " + f + " (errore " + r.status + ").");
        return r.json().catch(function () { throw new Error("Il file " + f + " contiene un errore di scrittura."); });
      });
    })).then(function (parti) {
      var D = {};
      parti.forEach(function (x) {
        if (x && typeof x === "object") Object.keys(x).forEach(function (k) { D[k] = x[k]; });
      });
      avvia(D);
    }, function (err) {
      avviso("Il sito non riesce a leggere i contenuti", [
        String(err && err.message ? err.message : err),
        "Se hai appena salvato dal pannello, il sito si sta ancora aggiornando: riprova fra un paio di minuti."
      ]);
    });
  }

  function avvia(D) {
    /* ---------- dati ---------- */
    var FIRMA = testo(D.firma) || "EVROISBE";
    var NOME = testo(D.nome);
    var TITOLO_BASE = NOME ? FIRMA + " | " + NOME : FIRMA;

    var idUsati = {};
    $$("[id]").forEach(function (n) { idUsati[n.id] = true; });

    function slug(s) {
      var b = testo(s).toLowerCase();
      if (b.normalize) b = b.normalize("NFD").replace(/[̀-ͯ]/g, "");
      b = b.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      return b || "lavoro";
    }

    /* Un video si può scrivere come semplice link oppure come
       { file: "...", titolo: "...", titolo_en: "...", anteprima: "...", formato: "16:9" }. */
    function videoLista(v) {
      var arr = Array.isArray(v) ? v : (v ? [v] : []);
      return arr.map(function (x) {
        if (!x) return null;
        if (typeof x === "string") return testo(x) ? { file: relativo(x), raw: {}, anteprima: "", formato: "" } : null;
        if (typeof x === "object") {
          var f = relativo(testo(x.file) || testo(x.link) || testo(x.src));
          return f ? { file: f, raw: x, anteprima: relativo(x.anteprima), formato: testo(x.formato) } : null;
        }
        return null;
      }).filter(Boolean);
    }
    function titoloVideo(v) { return testo(trad(v.raw, "titolo")); }
    function notaVideo(v) { return testo(trad(v.raw, "nota")); }
    function testoVideo(v) { return lista(trad(v.raw, "testo")); }

    /* Un file da scaricare: { file: "/scarica/...pdf", testo: "scarica ...", testo_en: "download ..." } */
    function scaricaDati(s) {
      if (!s) return null;
      if (typeof s === "string") return testo(s) ? { file: relativo(s), raw: {} } : null;
      var f = typeof s === "object" ? relativo(s.file) : "";
      return f ? { file: f, raw: s } : null;
    }

    function tre(n) { return ("00" + n).slice(-3); }

    /* Un libro da sfogliare:
       { titolo, nota, copertina, pagine: [...], prima_pagina: 93 }
       oppure, per i libri lunghi, una cartella di pagine numerate:
       { ..., cartella: "/libri/genealogie/", prima_pagina: 2, quante: 327 } -> 002.jpg ... 328.jpg
       Il lato della prima pagina lo decide il numero (dispari a destra, pari a sinistra),
       a meno che «lato_prima_pagina» dica «destra» o «sinistra». */
    function libroDati(b) {
      if (!b || typeof b !== "object") return null;
      var prima = parseInt(b.prima_pagina, 10);
      if (isNaN(prima) || prima < 1) prima = 0;
      var pagine = lista(b.pagine).map(relativo);
      var cartella = relativo(b.cartella), quante = parseInt(b.quante, 10);
      if (!pagine.length && cartella && quante > 0) {
        if (!prima) prima = 1;
        cartella = cartella.replace(/\/?$/, "/");
        for (var k = 0; k < quante; k++) pagine.push(cartella + tre(prima + k) + ".jpg");
      }
      if (!pagine.length) return null;
      return {
        raw: b,
        copertina: relativo(b.copertina),
        pagine: pagine,
        prima: prima,
        lato: /^(destra|sinistra)$/.test(b.lato_prima_pagina) ? b.lato_prima_pagina : "",
        lungo: pagine.length > 8
      };
    }
    function libriDati(p) {
      var arr = Array.isArray(p.libri) ? p.libri.slice() : [];
      if (p.libro) arr.push(p.libro);
      return arr.map(libroDati).filter(Boolean);
    }

    /* Il punto da tenere quando la copertina viene tagliata */
    var FUOCHI = {
      "centro": "50% 50%", "in alto": "50% 8%", "un po' in alto": "50% 30%",
      "un po' in basso": "50% 70%", "in basso": "50% 92%", "a sinistra": "12% 50%", "a destra": "88% 50%"
    };
    function fuocoCss(v) {
      var x = testo(v).toLowerCase().replace(/’/g, "'");
      if (FUOCHI[x]) return FUOCHI[x];
      return /^\d{1,3}% \d{1,3}%$/.test(x) ? x : "";
    }

    var progetti = (Array.isArray(D.progetti) ? D.progetti : []).filter(Boolean).filter(function (p) {
      return p.nascosto !== true && p.nascosto !== "true";
    }).map(function (p) {
      var categoria = testo(p.categoria);
      var immagini = lista(p.immagini).map(relativo);
      var libri = libriDati(p);
      return {
        raw: p,
        nome: testo(p.titolo) || "Senza titolo",   /* il titolo italiano: dà l'indirizzo del lavoro */
        anno: testo(p.anno),
        categoria: categoria,
        chiave: categoria.toLowerCase(),
        copertina: relativo(p.copertina) || immagini[0] || (libri[0] && (libri[0].copertina || libri[0].pagine[0])) || "",
        fuoco: fuocoCss(p.fuoco),
        anteprimaVideo: relativo(p.anteprima_video),
        punti: lista(p.anteprima_punti).map(function (x) {          /* «file@x,y»: da dove comincia la crepa */
          var m = x.split("@"), o = (m[1] || "0.5,0.5").split(",");
          return { file: relativo(m[0]), x: parseFloat(o[0]) || 0, y: parseFloat(o[1]) || 0 };
        }),
        anteprime: lista(p.anteprime).map(relativo),
        video: videoLista(p.video),
        immagini: immagini,
        sequenza: testo(p.presentazione) === "sequenza" && immagini.length > 1,
        scarica: scaricaDati(p.scarica),
        libri: libri
      };
    });
    /* i testi di un lavoro nella lingua scelta */
    function titoloDi(p) { return testo(trad(p.raw, "titolo")) || t("senzaTitolo"); }
    function datoDi(p, campo) { return testo(trad(p.raw, campo)); }
    function testoDi(p) { return lista(trad(p.raw, "testo")); }

    /* l'indirizzo di un lavoro viene dal titolo italiano e non cambia con la lingua */
    progetti.forEach(function (p) {
      var s = slug(p.nome);
      if (idUsati[s] || s === "top") s = "lavoro-" + s;
      var base = s, n = 2;
      while (idUsati[s]) s = base + "-" + n++;
      idUsati[s] = true;
      p.slug = s;
    });

    /* ---------- immagini mancanti: un riquadro che dice quale file manca ---------- */
    function seManca(img) {
      img.addEventListener("error", function () {
        var box = el("div", { class: "mancante" }, [
          el("span", { text: t("nonTrovata") }),
          el("span", { text: img.getAttribute("src") })
        ]);
        if (img.parentNode) img.parentNode.replaceChild(box, img);
      });
      return img;
    }

    /* ---------- testi fissi ---------- */
    function testiFissi() {
      $$("[data-firma]").forEach(function (n) { n.textContent = FIRMA; });
      $$("[data-nome]").forEach(function (n) { n.textContent = NOME; });
      $$("[data-ruolo]").forEach(function (n) { n.textContent = testo(trad(D, "ruolo")); });
      document.title = TITOLO_BASE;
      $("#bozza").hidden = !D.bozza;

      var anni = [];
      progetti.forEach(function (p) {
        (p.anno.match(/\d{4}/g) || []).forEach(function (a) { anni.push(parseInt(a, 10)); });
      });
      if (anni.length) {
        var min = Math.min.apply(null, anni), max = Math.max.apply(null, anni);
        $("#anni-lavori").textContent = "selected works " + (min === max ? min : min + "–" + max);
      }
    }

    /* ---------- le sezioni ----------
       Sul computer ogni sezione è una pagina a sé e comincia dall'alto;
       sul telefono stanno una sotto l'altra, in un'unica pagina che scorre. */
    var SEZIONI = ["portfolio", "about", "curriculum", "contatti"];
    var schermoLargo = window.matchMedia ? window.matchMedia("(min-width: 1000px)") : { matches: false };
    function largo() { return schermoLargo.matches; }
    function paginaAperta() { return radice.getAttribute("data-pagina") || ""; }
    function apriPagina(nome) { radice.setAttribute("data-pagina", nome); }

    /* ---------- l'indice dentro il logo (sul computer) ----------
       Scelta una voce, la pagina d'ingresso si stringe nel logo, in alto a sinistra. Passandoci sopra
       si riapre come indice: a sinistra le quattro voci, a destra quello che c'è dentro ognuna.
       Un clic sul logo riporta all'ingresso. */
    var menuAperto = false;
    function chiudiMenu() {
      if (!menuAperto) return;
      menuAperto = false;
      radice.classList.remove("indice-aperto");
      var b = $(".testata__apri");
      b.setAttribute("aria-expanded", "false");
      b.setAttribute("aria-label", t("apriIndice"));
    }
    function apriMenu() {
      if (menuAperto || !largo()) return;
      menuAperto = true;
      $("#menu")._da = Date.now();
      var qui = paginaAperta() === "lavoro" ? "portfolio" : paginaAperta();
      scena(qui || "portfolio");
      radice.classList.remove("testata-via");
      radice.classList.add("indice-aperto");
      var b = $(".testata__apri");
      b.setAttribute("aria-expanded", "true");
      b.setAttribute("aria-label", t("chiudiIndice"));
    }
    function scena(nome) {
      $$("#menu [data-voce]").forEach(function (a) { a.classList.toggle("menu__voce--scelta", a.getAttribute("data-voce") === nome); });
      $$("#menu [data-scena]").forEach(function (s) { s.classList.toggle("menu__scena--aperta", s.getAttribute("data-scena") === nome); });
    }
    function preparaMenu() {
      var menu = $("#menu"), marchio = $(".testata__marchio"), firma = $(".testata__firma"), apri = $(".testata__apri");
      var attesa = 0, cambio = 0, fermo = false, tocco = "";
      if (!menu) return;
      function esci(e) {
        if (e.pointerType !== "mouse") return;
        clearTimeout(attesa);
        attesa = setTimeout(chiudiMenu, 280);
      }
      marchio.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "mouse" || fermo) return;
        clearTimeout(attesa);
        attesa = setTimeout(apriMenu, 70);
      });
      marchio.addEventListener("pointerleave", function (e) { fermo = false; esci(e); });
      menu.addEventListener("pointerenter", function () { clearTimeout(attesa); });
      menu.addEventListener("pointerleave", esci);
      /* col dito, sui tablet larghi, il primo tocco sul logo apre l'indice */
      firma.addEventListener("pointerdown", function (e) { tocco = e.pointerType; });
      firma.addEventListener("click", function (e) {
        if (largo() && tocco === "touch" && !menuAperto) { e.preventDefault(); apriMenu(); return; }
        fermo = true;
        clearTimeout(attesa);
        chiudiMenu();
      });
      apri.addEventListener("click", function () {
        clearTimeout(attesa);
        if (menuAperto) { if (Date.now() - menu._da > 500) chiudiMenu(); } else apriMenu();
      });
      $$("[data-voce]", menu).forEach(function (a) {
        var nome = a.getAttribute("data-voce");
        /* un attimo di attesa: andando in diagonale verso destra non si cambia voce per sbaglio */
        a.addEventListener("pointerenter", function () { clearTimeout(cambio); cambio = setTimeout(function () { scena(nome); }, 90); });
        a.addEventListener("pointerleave", function () { clearTimeout(cambio); });
        a.addEventListener("focus", function () { scena(nome); });
      });
      /* scelta una voce l'indice si chiude, e non si riapre finché il mouse non esce dal logo */
      menu.addEventListener("click", function (e) {
        if (!e.target.closest("a")) return;
        clearTimeout(attesa);
        fermo = marchio.matches(":hover");
        chiudiMenu();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape" || !menuAperto) return;
        var dentro = menu.contains(document.activeElement);
        chiudiMenu();
        if (dentro) apri.focus();
      });
      function fuori(e) { if (menuAperto && !e.target.closest("#menu, .testata")) chiudiMenu(); }
      document.addEventListener("click", fuori);
      document.addEventListener("focusin", fuori);
      disegnaOrlo();
    }
    /* il bordo dell'indice e quello del logo non sono linee: la carta finisce a punti, come il ritratto */
    function disegnaOrlo() {
      [["--orlo", 44], ["--orlo-corto", 28]].forEach(function (o) {
        var g = grana(), c = document.createElement("canvas"), x = c.getContext("2d"), W = 128, H = o[1];
        c.width = W; c.height = H;
        var im = x.createImageData(W, H), i, k;
        for (i = 0; i < W * H; i++) {
          var px = (i % W) >> 1, py = Math.floor(i / W) >> 1;
          k = (py + 0.5) / (H / 2);
          im.data[i * 4 + 3] = g[(py & 63) * 64 + (px & 63)] > k * k * (3 - 2 * k) ? 255 : 0;
        }
        x.putImageData(im, 0, 0);
        radice.style.setProperty(o[0], "url(" + c.toDataURL() + ")");
      });
    }

    /* accanto al logo: la sezione in cui si è e le sue parti, e nient'altro */
    function disegnaQui() {
      var box = $("#qui");
      if (!box) return;
      var pagina = paginaAperta(), sezione = pagina === "lavoro" ? "portfolio" : pagina, parti = [];
      box.textContent = "";
      if (SEZIONI.indexOf(sezione) < 0) return;
      box.appendChild(el("a", { class: "qui__sezione", href: "#" + sezione, text: t(sezione), onclick: function (e) { if (pagina === sezione) { e.preventDefault(); vai(0); } } }));
      if (sezione === "portfolio") parti = CATEGORIE.map(filtroCategoria);
      if (sezione === "curriculum") parti = $$(".cv__sezione").map(function (d, i) {
        var nome = $("summary > span", d);
        return el("a", { class: "filtro", href: "#curriculum", text: (nome ? nome.textContent : "").toLowerCase(), onclick: function (e) { e.preventDefault(); apriCv(i); } });
      });
      if (parti.length) box.appendChild(el("span", { class: "qui__parti" }, parti));
      if (pagina === "lavoro") {
        var p = lavoroDa(hashAttuale()), n = progetti.length, i = progetti.indexOf(p);
        if (i >= 0 && n > 1) {
          var prec = progetti[(i - 1 + n) % n], succ = progetti[(i + 1) % n];
          box.appendChild(el("span", { class: "qui__passo" }, [
            el("a", { href: "#" + prec.slug, "aria-label": t("precedente") + ": " + titoloDi(prec), text: "←" }),
            el("span", { text: due(i + 1) + "/" + due(n) }),
            el("a", { href: "#" + succ.slug, "aria-label": t("successivo") + ": " + titoloDi(succ), text: "→" })
          ]));
        }
      }
      if (sezione === "portfolio") segnaCategoria(categoriaAttiva);
      misuraTestata();
    }
    /* quanto è larga la parte in alto: la frase della categoria le sta accanto, a destra, se c'è posto */
    function misuraTestata() {
      if (!largo()) return;
      var w = $(".testata").offsetWidth;
      if (!w) return;
      radice.style.setProperty("--testata", w + "px");
      radice.classList.toggle("testata-lunga", window.innerWidth - w < 300);
    }

    /* scorrendo in giù quello che sta in alto se ne va, e torna appena si risale;
       nel portfolio e nel curriculum resta, perché serve a passare da una parte all'altra */
    function preparaTestata() {
      var prima = window.scrollY, giu = 0;
      window.addEventListener("scroll", function () {
        var y = window.scrollY, d = y - prima;
        prima = y;
        if (!largo() || menuAperto) return;
        giu = d > 0 ? Math.max(0, giu) + d : Math.min(0, giu) + d;
        if (y < 90 || giu < -14 || paginaAperta() === "portfolio" || paginaAperta() === "curriculum") radice.classList.remove("testata-via");
        else if (giu > 40) radice.classList.add("testata-via");
      }, { passive: true });
      document.addEventListener("pointermove", function (e) {
        if (e.pointerType === "mouse" && e.clientY < 60) radice.classList.remove("testata-via");
      }, { passive: true });
    }

    /* sul telefono le voci in alto segnano la sezione che si sta guardando */
    var segnaIndice = function () {};
    function preparaIndice() {
      var voci = $$(".testata__nav a[data-sezione]");
      if (!voci.length) return;
      segnaIndice = function (nome) {
        voci.forEach(function (a) {
          if (a.getAttribute("data-sezione") === nome) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      };
      if (!("IntersectionObserver" in window)) return;
      var oss = new IntersectionObserver(function (voce) {
        if (largo() || vista !== "home" || radice.classList.contains("inizio")) return;
        voce.forEach(function (x) { if (x.isIntersecting) segnaIndice(x.target.id); });
      }, { rootMargin: "-40% 0px -55% 0px" });
      SEZIONI.forEach(function (id) {
        var s = document.getElementById(id);
        if (s) oss.observe(s);
      });
    }

    /* L'indirizzo email grande dei contatti sta sempre su una riga:
       se è lungo, si rimpicciolisce quanto basta. */
    function adattaEmail() {
      var a = $("#email");
      if (!a || !a.offsetParent || !a.firstChild) return;
      a.style.fontSize = "";
      var r = document.createRange();
      r.selectNodeContents(a);
      var w = r.getBoundingClientRect().width;
      var cw = a.parentNode.clientWidth;
      if (w > 0 && cw > 0 && w > cw) a.style.fontSize = (parseFloat(getComputedStyle(a).fontSize) * cw / w * 0.98) + "px";
    }

    /* Il titolo di un lavoro va a capo solo fra una parola e l'altra:
       se una parola da sola non ci sta, il titolo si rimpicciolisce. */
    function adattaTitolo() {
      var h = $(".lavoro__titolo");
      if (!h || !h.offsetParent) return;
      h.style.fontSize = "";
      h.style.overflowWrap = "normal";
      for (var k = 0; k < 3; k++) {
        var cw = h.clientWidth, sw = h.scrollWidth;
        if (!cw || sw <= cw + 1) break;
        h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * cw / sw * 0.98) + "px";
      }
    }

    /* ---------- portfolio: diviso per categorie ----------
       Le categorie e il loro ordine vengono da «Profilo e contatti» > «Categorie del portfolio»;
       dentro ogni categoria i lavori seguono l'ordine del pannello. */
    function due(n) { return (n < 10 ? "0" : "") + n; }

    var CATEGORIE = (function () {
      var arr = Array.isArray(D.categorie) ? D.categorie : lista(D.categorie);
      var out = [], visto = {};
      function aggiungi(nome, raw) {
        nome = testo(nome);
        var k = nome.toLowerCase();
        if (visto[k]) return;
        visto[k] = true;
        out.push({ nome: nome, chiave: k, raw: raw || {} });
      }
      arr.forEach(function (c) {
        if (typeof c === "string") aggiungi(c, {});
        else if (c && typeof c === "object" && testo(c.nome)) aggiungi(c.nome, c);
      });
      progetti.forEach(function (p) { aggiungi(p.categoria, {}); });
      return out.filter(function (c) {
        c.lavori = progetti.filter(function (p) { return p.chiave === c.chiave; });
        return c.lavori.length > 0;
      });
    })();
    /* i lavori in fila categoria dopo categoria (vale anche per «precedente» e «successivo») */
    progetti = CATEGORIE.reduce(function (tutti, c) { return tutti.concat(c.lavori); }, []);
    CATEGORIE.forEach(function (c) {
      var s = "categoria-" + (c.nome ? slug(c.nome) : "altro");
      while (idUsati[s]) s += "-";
      idUsati[s] = true;
      c.id = s;
    });
    function nomeCategoria(c) { return testo(trad(c.raw, "nome")) || c.nome; }

    /* l'indice delle categorie: sul telefono sopra il portfolio, sul computer accanto al logo */
    var categoriaAttiva = "";
    function segnaCategoria(id) {
      categoriaAttiva = id;
      $$(".filtro[data-categoria]").forEach(function (a) {
        if (a.getAttribute("data-categoria") === id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
    function filtroCategoria(c) {
      return el("a", {
        class: "filtro", href: "#" + c.id, "data-categoria": c.id,
        onclick: function (e) { e.preventDefault(); vaiACategoria(c.id); }
      }, [nomeCategoria(c), el("span", { class: "filtro__n", text: String(c.lavori.length) })]);
    }
    function disegnaIndiceCategorie() {
      var box = $("#filtri");
      if (box) {
        box.textContent = "";
        box.hidden = CATEGORIE.length < 2;
        CATEGORIE.forEach(function (c) { box.appendChild(filtroCategoria(c)); });
      }
      segnaCategoria(categoriaAttiva);
      disegnaMenuLavori();
    }
    /* nell'indice, accanto a «portfolio»: una colonna per categoria, tutti i titoli e, a destra, la copertina di quello sotto il mouse */
    function disegnaMenuLavori() {
      var box = $("#menu-lavori");
      if (!box) return;
      box.textContent = "";
      var foto = el("img", { class: "menu__foto", alt: "", decoding: "async" });
      function mostraFoto(p) { if (p.copertina && foto.getAttribute("src") !== p.copertina) foto.src = p.copertina; }
      CATEGORIE.forEach(function (c) {
        box.appendChild(el("div", { class: "menu__colonna" }, [
          el("a", {
            class: "menu__categoria", href: "#" + c.id, text: nomeCategoria(c),
            onclick: function (e) { e.preventDefault(); vaiACategoria(c.id); }
          }),
          el("ul", null, c.lavori.map(function (p) {
            return el("li", null, [el("a", { href: "#" + p.slug, onpointerenter: function () { mostraFoto(p); }, onfocus: function () { mostraFoto(p); } }, [
              el("span", { class: "menu__lavoro", text: titoloDi(p) }), el("span", { class: "menu__anno", text: p.anno })
            ])]);
          }))
        ]));
      });
      var cornice = el("div", { class: "menu__cornice", "aria-hidden": "true" }, [foto]);
      box.appendChild(cornice);
      if (progetti.length) mostraFoto(progetti[0]);
    }
    function vaiACategoria(id) {
      function fai() {
        var sez = document.getElementById(id);
        if (sez) sez.scrollIntoView({ behavior: calma ? "auto" : "smooth", block: "start" });
        segnaCategoria(id);
      }
      if (vista !== "home" || (largo() && paginaAperta() !== "portfolio")) { dopoPercorso = fai; posizioneHome = 0; location.hash = "portfolio"; return; }
      if (location.hash !== "#portfolio" && history.replaceState) history.replaceState(null, "", "#portfolio");
      fai();
    }
    function preparaCategorie() {
      if (!("IntersectionObserver" in window)) return;
      var oss = new IntersectionObserver(function (voci) {
        if (vista !== "home" || radice.classList.contains("inizio")) return;
        voci.forEach(function (x) { if (x.isIntersecting) segnaCategoria(x.target.id); });
      }, { rootMargin: "-35% 0px -60% 0px" });
      CATEGORIE.forEach(function (c) { var sez = document.getElementById(c.id); if (sez) oss.observe(sez); });
    }

    /* le copertine si vedono intere, mai tagliate: ogni riquadro prende la proporzione
       della sua immagine, e i lavori affiancati hanno la stessa altezza */
    function proporzioneCopertina(a, r) {
      if (r > 0) a.style.setProperty("--r", Math.max(0.5, Math.min(2.6, r)).toFixed(4));
      sommaFile();
    }
    /* la somma delle proporzioni di una fila: serve a non farla diventare troppo alta. Poi, sul computer, si compone */
    var attesaFile = false;
    function sommaFile() {
      if (attesaFile) return;
      attesaFile = true;
      requestAnimationFrame(function () {
        attesaFile = false;
        $$(".fila").forEach(function (f) {
          var somma = 0;
          Array.prototype.forEach.call(f.children, function (x) {
            somma += parseFloat(x.style.getPropertyValue("--r")) || 4 / 3;
          });
          f.style.setProperty("--somma", somma.toFixed(4));
        });
        disponi();
      });
    }

    /* ---------- anteprime che si muovono ----------
       Al passaggio del mouse (o, sul telefono, quando l'anteprima è in vista) la copertina si sgrana in punti,
       a partire da dove sta il puntatore, e sotto compare l'anteprima: un video, le altre immagini del lavoro,
       oppure una storia fatta solo di punti. Uscendo la copertina si ricompone allo stesso modo. */
    var conMouse = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var risparmio = !!(navigator.connection && navigator.connection.saveData);
    var ROSSO_PX = 0xFF1B24E3;

    function fotogrammi(p) {
      var f = [p.copertina];
      var fonte = (p.anteprime.length ? p.anteprime : p.immagini).slice();
      if (!fonte.length && p.libri.length) {
        var L = p.libri[0], n = L.pagine.length;
        [0.04, 0.2, 0.42, 0.66, 0.9].forEach(function (x) { fonte.push(L.pagine[Math.min(n - 1, Math.floor(n * x))]); });
      }
      fonte.forEach(function (s) { if (s && f.indexOf(s) < 0) f.push(s); });
      return f.slice(0, 9);
    }

    /* che cosa si vede adesso nel riquadro: copertina, clip, scorre o punti */
    function strato(a) { return a.getAttribute("data-strato") || "copertina"; }
    function mostraStrato(a, nome) { a.setAttribute("data-strato", nome); }

    /* una fotografia di quello che si vede nel riquadro in questo momento */
    function fotografa(a, box, W, H) {
      var d = Math.min(2, window.devicePixelRatio || 1), c = document.createElement("canvas"), x = c.getContext("2d");
      c.width = Math.round(W * d); c.height = Math.round(H * d);
      x.scale(d, d);
      function metti(im, w, h, intera) {
        if (!w || !h) return;
        var s = intera ? Math.min(W / w, H / h) : Math.max(W / w, H / h);
        x.drawImage(im, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s);
      }
      var quale = strato(a), stile = getComputedStyle(box);
      x.fillStyle = quale === "clip" ? "#000" : quale === "punti" || quale === "scorre" ? "#EBEBE9" : stile.getPropertyValue("--velo");
      x.fillRect(0, 0, W, H);
      try {
        if (quale === "clip" && a._clip) metti(a._clip, a._clip.videoWidth, a._clip.videoHeight, a._clip.classList.contains("opera__clip--intera"));
        else if (quale === "punti" && a._punti) { x.imageSmoothingEnabled = false; x.drawImage(a._punti.tela, 0, 0, W, H); }
        else if (quale === "scorre" && a._scorre) {
          var R = box.getBoundingClientRect();
          $$("img", a._scorre.lastra).forEach(function (im) {
            var r = im.getBoundingClientRect();
            if (im.naturalWidth) x.drawImage(im, r.left - R.left, r.top - R.top, r.width, r.height);
          });
        } else {
          var im = $(".opera__img > img", a);
          if (im && im.naturalWidth) metti(im, im.naturalWidth, im.naturalHeight, false);
        }
        if (a._grana && a._grana.viva) x.drawImage(a._grana.tela, 0, 0, W, H);
      } catch (e) { /* senza fotografia il cambio è secco */ }
      return c;
    }
    /* la fotografia di prima se ne va a punti, partendo da un punto del riquadro; sotto c'è già quello che viene dopo */
    function sgrana(a, cambia, px, py) {
      var box = $(".opera__img", a), W = box.clientWidth, H = box.clientHeight;
      if (calma || !W || !H || document.hidden) { cambia(); return; }
      var foto = fotografa(a, box, W, H), g = a._grana;
      if (!g) {
        g = a._grana = { tela: el("canvas", { class: "opera__grana", "aria-hidden": "true" }), viva: false, giro: 0 };
        box.appendChild(g.tela);
      }
      cambia();
      var mio = ++g.giro, P = 2, mw = Math.ceil(W / P), mh = Math.ceil(H / P), n = mw * mh, i, x, y;
      var ox = (px === undefined ? 0.5 : px) * mw, oy = (py === undefined ? 0.5 : py) * mh;
      var lontano = Math.sqrt(Math.pow(Math.max(ox, mw - ox), 2) + Math.pow(Math.max(oy, mh - oy), 2)) || 1;
      var b = grana(), quando = new Float32Array(n);
      for (y = 0, i = 0; y < mh; y++) for (x = 0; x < mw; x++, i++) {
        var dx = x - ox, dy = y - oy;
        quando[i] = Math.sqrt(dx * dx + dy * dy) / lontano * 0.6 + b[(y & 63) * 64 + (x & 63)] * 0.4;
      }
      var tela = g.tela, tc = tela.getContext("2d");
      tela.width = foto.width; tela.height = foto.height;
      tc.drawImage(foto, 0, 0);
      var masc = document.createElement("canvas"), rossa = document.createElement("canvas");
      masc.width = rossa.width = mw; masc.height = rossa.height = mh;
      var mc = masc.getContext("2d"), rc = rossa.getContext("2d"), mi = mc.createImageData(mw, mh), ri = rc.createImageData(mw, mh);
      var mp = new Uint32Array(mi.data.buffer), rp = new Uint32Array(ri.data.buffer), inizio = 0;
      g.viva = true;
      tela.style.display = "block";
      (function passo(ms) {
        if (mio !== g.giro) return;
        if (!inizio) inizio = ms;
        var k = Math.min(1, (ms - inizio) / 620), q = k * 1.06;
        if (k >= 1 || !a.isConnected) { g.viva = false; tela.style.display = "none"; return; }
        for (i = 0; i < n; i++) {
          var r = quando[i] - q;
          mp[i] = r > 0 ? 0xFF000000 : 0;
          rp[i] = r > 0 && r < 0.045 ? ROSSO_PX : 0;
        }
        mc.putImageData(mi, 0, 0); rc.putImageData(ri, 0, 0);
        tc.globalCompositeOperation = "copy"; tc.imageSmoothingEnabled = true;
        tc.drawImage(foto, 0, 0);
        tc.imageSmoothingEnabled = false;
        tc.globalCompositeOperation = "destination-in"; tc.drawImage(masc, 0, 0, tela.width, tela.height);
        tc.globalCompositeOperation = "source-over"; tc.drawImage(rossa, 0, 0, tela.width, tela.height);
        requestAnimationFrame(passo);
      })(performance.now());
    }

    /* proporzioni (larghezza / altezza) delle immagini già misurate */
    var proporzioni = {};
    function misuraTutte(lista, fatto) {
      var mancano = lista.filter(function (u) { return !proporzioni[u]; });
      var n = mancano.length, finito = false;
      if (!n) { fatto(); return; }
      var attesa = setTimeout(chiudi, 2500);
      function chiudi() { if (finito) return; finito = true; clearTimeout(attesa); fatto(); }
      mancano.forEach(function (u) {
        var im = new Image();
        im.onload = function () {
          if (im.naturalWidth && im.naturalHeight) proporzioni[u] = im.naturalWidth / im.naturalHeight;
          if (--n === 0) chiudi();
        };
        im.onerror = function () { if (--n === 0) chiudi(); };
        im.src = u;
      });
    }

    /* Le immagini che scorrono vanno in «pagine» e si vedono sempre intere, mai tagliate:
       in un riquadro largo stanno affiancate (due o tre insieme, se sono verticali),
       in un riquadro alto le immagini orizzontali stanno una sopra l'altra.
       Ogni pagina prende le immagini che, insieme, riempiono meglio il riquadro.
       La prima pagina è la copertina, come si vede da ferma. */
    function pagineDi(f, rBox) {
      function r(u) { return proporzioni[u] || 1; }
      /* un panorama lunghissimo in un riquadro stretto diventerebbe una striscia minuscola: si salta */
      var resto = f.slice(1).filter(function (u) { return Math.abs(Math.log(r(u) / rBox)) <= Math.log(3); });
      if (!resto.length) resto = f.slice(1);
      var ordinate = resto.map(r).sort(function (x, y) { return x - y; });
      var med = ordinate.length ? ordinate[Math.floor(ordinate.length / 2)] : rBox;
      var colonna = med > rBox * 1.15;
      /* proporzione di un gruppo di immagini affiancate o impilate */
      function insieme(g) {
        if (!colonna) return g.reduce(function (t, x) { return t + x.r; }, 0);
        return 1 / g.reduce(function (t, x) { return t + 1 / x.r; }, 0);
      }
      function pieno(g) { var q = insieme(g); return Math.min(q, rBox) / Math.max(q, rBox); }
      var pagine = [[{ src: f[0], copertina: true }]], pagina = [];
      resto.forEach(function (u) {
        var x = { src: u, r: r(u) };
        if (pagina.length && (pagina.length >= 3 || pieno(pagina.concat([x])) <= pieno(pagina))) {
          pagine.push(pagina);
          pagina = [];
        }
        pagina.push(x);
      });
      if (pagina.length) pagine.push(pagina);
      return { pagine: pagine, colonna: colonna };
    }
    /* mette le immagini di una pagina nella lastra, intere e centrate */
    function riempi(lastra, pagina, fuoco, box, colonna) {
      lastra.textContent = "";
      if (pagina[0].copertina) {
        var c = el("img", { alt: "", decoding: "async", src: pagina[0].src });
        if (fuoco) c.style.objectPosition = fuoco;
        lastra.appendChild(c);
        return " opera__lastra--copertina";
      }
      var W = box.clientWidth, H = box.clientHeight;
      var bordo = Math.round(Math.max(8, Math.min(26, Math.min(W, H) * 0.05)));
      var fra = Math.round(Math.max(6, bordo * 0.6));
      var k = pagina.length, lato;
      if (!colonna) {
        var somma = pagina.reduce(function (t, x) { return t + x.r; }, 0);
        lato = Math.min(H - 2 * bordo, (W - 2 * bordo - (k - 1) * fra) / somma);
      } else {
        var inv = pagina.reduce(function (t, x) { return t + 1 / x.r; }, 0);
        lato = Math.min(W - 2 * bordo, (H - 2 * bordo - (k - 1) * fra) / inv);
      }
      lastra.style.gap = fra + "px";
      pagina.forEach(function (x) {
        var im = el("img", { alt: "", decoding: "async", src: x.src });
        im.style.width = Math.floor(colonna ? lato : lato * x.r) + "px";
        im.style.height = Math.floor(colonna ? lato / x.r : lato) + "px";
        lastra.appendChild(im);
      });
      return colonna ? " opera__lastra--colonna" : "";
    }
    function pronta(pagina) {
      return Promise.all(pagina.map(function (x) {
        var im = new Image();
        im.src = x.src;
        return (im.decode ? im.decode() : Promise.resolve()).catch(function () {});
      }));
    }
    function muovi(a) {
      var p = a._p;
      if (!p || a.hidden || a._attiva) return;
      a._attiva = true;
      var box = $(".opera__img", a);
      if (p.punti.length) { storiaAPunti(a, box, p); return; }
      if (p.anteprimaVideo) {
        var v = a._clip;
        if (!v) {
          v = document.createElement("video");
          v.className = "opera__clip";
          v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
          v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
          v.preload = "auto";
          if (p.fuoco) v.style.objectPosition = p.fuoco;
          v.addEventListener("loadedmetadata", function () {
            var rb = box.clientWidth / Math.max(1, box.clientHeight), rv = v.videoWidth / Math.max(1, v.videoHeight);
            v.classList.toggle("opera__clip--intera", Math.abs(Math.log(rv / rb)) > 0.08);
          });
          v.addEventListener("timeupdate", function () {   /* il primo fotogramma c'è: si può scoprire */
            if (a._attiva && strato(a) !== "clip") sgrana(a, function () { mostraStrato(a, "clip"); }, a._px, a._py);
          });
          v.src = p.anteprimaVideo;
          box.appendChild(v);
          a._clip = v;
        } else v.currentTime = 0;
        var pr = v.play();
        if (pr && pr.catch) pr.catch(function () {});
        return;
      }
      scorri_(a, box, p);
    }
    function ferma(a) {
      if (!a._attiva) return;
      a._attiva = false;
      clearTimeout(a._timer);
      if (strato(a) !== "copertina") sgrana(a, function () { mostraStrato(a, "copertina"); }, a._px, a._py);
      if (a._clip) a._clip.pause();
    }
    /* le immagini del lavoro, una pagina dopo l'altra */
    function scorri_(a, box, p) {
      var s = a._scorre;
      if (!s) {
        var lastra = el("div", { class: "opera__lastra" }), conta = el("span", { class: "opera__conta" });
        box.appendChild(el("div", { class: "opera__scorre", "aria-hidden": "true" }, [lastra, conta]));
        s = a._scorre = { f: fotogrammi(p), i: 0, lastra: lastra, conta: conta, giro: 0 };
      }
      if (s.f.length < 2) return;
      clearTimeout(a._timer);
      var mio = ++s.giro;                     /* un solo scorrimento alla volta */
      function vivo() { return a._attiva && mio === s.giro; }
      misuraTutte(s.f, function () {
        if (!vivo()) return;
        /* le pagine dipendono dalla forma del riquadro, che cambia con lo schermo */
        var esito = pagineDi(s.f, box.clientWidth / Math.max(1, box.clientHeight)), pagine = esito.pagine, primo = true;
        if (pagine.length < 2) return;
        s.i = 0;
        function prossimo() {
          if (!vivo()) return;
          var j = (s.i + 1) % pagine.length;
          pronta(pagine[j]).then(function () {
            if (!vivo()) return;
            sgrana(a, function () {
              if (pagine[j][0].copertina) { mostraStrato(a, "copertina"); return; }
              s.lastra.className = "opera__lastra" + riempi(s.lastra, pagine[j], p.fuoco, box, esito.colonna);
              s.conta.textContent = due(j + 1) + " / " + due(pagine.length);
              mostraStrato(a, "scorre");
            }, primo ? a._px : Math.random(), primo ? a._py : Math.random());
            primo = false;
            s.i = j;
            a._timer = setTimeout(prossimo, 2000);
          });
        }
        a._timer = setTimeout(prossimo, 120);
      });
    }

    /* ---------- una storia fatta solo di punti ----------
       Le tavole sono disegni a retino, punti neri e rossi sulla carta del sito. Da un punto parte
       una crepa: i punti si staccano, cadono, si posano in polvere; poi la polvere cresce dal basso
       e diventa la tavola dopo. I punti rossi restano rossi: l'occhio dell'automa finisce per essere un fiore. */
    var tavole = {};
    function caricaTavola(file, fatto) {
      var k = file + ".png";
      if (tavole[k]) { fatto(tavole[k]); return; }
      var im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
        c.width = w; c.height = h;
        x.drawImage(im, 0, 0);
        var d = x.getImageData(0, 0, w, h).data, T = { w: w, h: h, neri: [], rossi: [] }, i, j;
        /* colonna per colonna, dall'alto in basso: così due tavole si accoppiano punto a punto senza incroci */
        for (i = 0; i < w; i++) for (j = 0; j < h; j++) {
          var q = (j * w + i) * 4;
          if (d[q + 3] > 127) (d[q] > 110 && d[q + 1] < 100 ? T.rossi : T.neri).push(j * w + i);
        }
        tavole[k] = T;
        fatto(T);
      };
      im.src = k;
    }
    function passaggioPunti(A, B, ox, oy) {
      var w = A.w, h = A.h, g = grana(), n = 0, liste = [[A.neri, B.neri, 0], [A.rossi, B.rossi, 1]];
      liste.forEach(function (l) { n += Math.max(l[0].length, l[1].length); });
      var P = { n: n, ax: new Float32Array(n), ay: new Float32Array(n), bx: new Float32Array(n), by: new Float32Array(n), via: new Float32Array(n), cade: new Float32Array(n), vx: new Float32Array(n), px: new Float32Array(n), py: new Float32Array(n), su: new Float32Array(n), caso: new Float32Array(n), rosso: new Uint8Array(n), dura: 0 };
      var k = 0, lontano = Math.hypot(Math.max(ox, 1 - ox) * w, Math.max(oy, 1 - oy) * h);
      liste.forEach(function (l) {
        var a = l[0], b = l[1], m = Math.max(a.length, b.length), i;
        if (!a.length || !b.length) { P.n -= m; return; }
        for (i = 0; i < m; i++, k++) {
          var qa = a[Math.floor(i * a.length / m)], qb = b[Math.floor(i * b.length / m)];
          var ax = qa % w, ay = (qa - ax) / w, bx = qb % w, by = (qb - bx) / w;
          var n1 = g[(i * 7 + ax) & 4095], n2 = g[(i * 13 + ay * 5 + 901) & 4095], n3 = g[(i * 29 + 377) & 4095];
          P.ax[k] = ax; P.ay[k] = ay; P.bx[k] = bx; P.by[k] = by; P.rosso[k] = l[2]; P.caso[k] = n3;
          P.via[k] = Math.hypot(ax - ox * w, ay - oy * h) / lontano * 0.95 + n1 * 0.22;
          P.py[k] = h - 1 - n2 * n2 * h * (0.07 + 0.03 * Math.sin(ax * 0.021) + 0.025 * Math.sin(ax * 0.057 + 1));
          P.cade[k] = Math.sqrt(Math.max(0, 2 * (P.py[k] - ay)) / 1500) + 0.02;
          P.vx[k] = (n1 - 0.5) * 70 + (ax - ox * w) * 0.16;
          P.px[k] = ax + P.vx[k] * P.cade[k];
          /* cresce dal basso, a ciuffi: ogni colonnina col suo passo; prima però deve essere caduto */
          P.su[k] = Math.max(0.95 + (1 - by / h) * 0.7 + g[((bx >> 3) * 17 + 50) & 4095] * 0.4 + n2 * 0.15, P.via[k] + P.cade[k] + 0.05);
          if (P.su[k] > P.dura) P.dura = P.su[k];
        }
      });
      P.dura += 0.8;
      return P;
    }
    function storiaAPunti(a, box, p) {
      var s = a._punti;
      if (!s) {
        s = a._punti = { tela: el("canvas", { class: "opera__punti", "aria-hidden": "true" }), piccola: document.createElement("canvas"), giro: 0, mano: null };
        box.appendChild(s.tela);
        a.addEventListener("pointermove", function (e) {
          var R = box.getBoundingClientRect();
          s.mano = e.pointerType === "mouse" && e.clientY < R.bottom ? [(e.clientX - R.left) / R.width, (e.clientY - R.top) / R.height] : null;
        });
        a.addEventListener("pointerleave", function () { s.mano = null; });
      }
      var mio = ++s.giro, T = [], mancano = p.punti.length;
      p.punti.forEach(function (x, i) { caricaTavola(x.file, function (q) { T[i] = q; if (--mancano === 0) parti(); }); });
      function parti() {
        if (!a._attiva || mio !== s.giro) return;
        var w = T[0].w, h = T[0].h, pc = s.piccola.getContext("2d"), tc = s.tela.getContext("2d"), N = T.length;
        s.piccola.width = w; s.piccola.height = h;
        var im = pc.createImageData(w, h), px = new Uint32Array(im.data.buffer), nero = 0xFF000000;
        var passi = [], i = 0, da = 0, spinta = 0, mx = 0, my = 0, PAUSA = [0.8, 1.7, 1];
        function disegna(tt) {
          var P = passi[i] || (passi[i] = passaggioPunti(T[i], T[(i + 1) % N], p.punti[i].x, p.punti[i].y));
          px.fill(0);
          spinta += ((s.mano && conMouse ? 1 : 0) - spinta) * 0.12;
          if (s.mano) { mx = s.mano[0] * w; my = s.mano[1] * h; }
          var R = 46, forte = spinta * Math.max(0, Math.min(1, Math.min(mx, w - mx, my, h - my) / 30)), k, n = P.n;
          for (k = 0; k < n; k++) {
            var x, y, c = P.rosso[k], tau = tt - P.via[k];
            if (tau <= 0) { x = P.ax[k]; y = P.ay[k]; }
            else if (tt < P.su[k]) {
              if (tau < P.cade[k]) {
                x = P.ax[k] + P.vx[k] * tau; y = P.ay[k] + 750 * tau * tau;
                if (tau < 0.16 && P.caso[k] < 0.4) c = 1;
              } else { x = P.px[k]; y = P.py[k]; }
            } else {
              var e = Math.min(1, (tt - P.su[k]) / 0.8), q = 1 - (1 - e) * (1 - e) * (1 - e), z = q * q;
              x = P.px[k] + (P.bx[k] - P.px[k]) * z + Math.sin(e * 5 + P.caso[k] * 6) * 7 * (1 - q); y = P.py[k] + (P.by[k] - P.py[k]) * q;
            }
            if (forte > 0.02) {
              var dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
              if (d2 < R * R && d2 > 0) {
                var d = Math.sqrt(d2), f = (1 - d / R) * forte * (10 + 34 * P.caso[k]);
                x += dx / d * f; y += dy / d * f;
                if (f > 15) c = 1;
              }
            }
            x = (x + 0.5) | 0; y = (y + 0.5) | 0;
            if (x >= 0 && x < w && y >= 0 && y < h) px[y * w + x] = c ? ROSSO_PX : nero;
          }
          pc.putImageData(im, 0, 0);
          var sc = Math.max(1, Math.min(3, Math.round(box.clientWidth * (window.devicePixelRatio || 1) / w)));
          if (s.tela.width !== w * sc) { s.tela.width = w * sc; s.tela.height = h * sc; }
          tc.imageSmoothingEnabled = false;
          tc.clearRect(0, 0, s.tela.width, s.tela.height);
          tc.drawImage(s.piccola, 0, 0, s.tela.width, s.tela.height);
        }
        disegna(0);
        sgrana(a, function () { mostraStrato(a, "punti"); }, a._px, a._py);
        (function passo(ms) {
          if (mio !== s.giro || !a.isConnected) return;
          if (!a._attiva && !(a._grana && a._grana.viva)) return;
          requestAnimationFrame(passo);
          if (!a._attiva) return;
          if (!da) da = ms;
          var tt = (ms - da) / 1000 - PAUSA[Math.min(i, PAUSA.length - 1)];
          if (tt > passi[i].dura) { i = (i + 1) % N; da = ms; tt = 0; }
          disegna(Math.max(0, tt));
        })(performance.now());
      }
    }
    /* Senza nessuno sopra le anteprime non restano ferme:
       - sul computer si anima da sola un'anteprima alla volta, a turno fra quelle in vista;
         appena il mouse va su un lavoro, si muove solo quello;
       - sul telefono si anima l'anteprima più vicina al centro dello schermo. */
    function preparaAnimazioni() {
      if (calma) return;
      var carte = $$(".opera").filter(function (a) {
        var p = a._p;
        return p && (p.punti.length || p.anteprimaVideo || fotogrammi(p).length > 1);
      });
      if (!carte.length) return;
      var sotto = null;                       /* il lavoro sotto il mouse */
      var giro = { timer: 0, attuale: null, ultimo: -1 };
      var inVista = [];

      function fermaGiro() {
        clearTimeout(giro.timer);
        giro.timer = 0;
        if (giro.attuale && giro.attuale !== sotto) ferma(giro.attuale);
        giro.attuale = null;
      }
      function riprendiGiro(attesa) {
        clearTimeout(giro.timer);
        giro.timer = setTimeout(passoGiro, attesa);
      }
      function passoGiro() {
        fermaGiro();
        if (sotto || document.hidden) return;
        var lista = carte.filter(function (a) { return !a.hidden && inVista.indexOf(a) >= 0; });
        if (!lista.length) return;            /* riparte quando un lavoro torna in vista */
        var dopo = lista.filter(function (a) { return carte.indexOf(a) > giro.ultimo; });
        var a = dopo.length ? dopo[0] : lista[0];
        giro.ultimo = carte.indexOf(a);
        giro.attuale = a;
        a._px = Math.random(); a._py = Math.random();
        muovi(a);
        giro.timer = setTimeout(function fine() {
          /* un'anteprima video più lunga finisce il suo giro */
          var v = giro.attuale && giro.attuale._clip, resta = v && v.duration ? v.duration - v.currentTime : 0;
          if (resta > 0.4 && resta < 5 && v.duration > 5.3 && v.currentTime > 1) { giro.timer = setTimeout(fine, resta * 1000 - 150); return; }
          if (giro.attuale && giro.attuale !== sotto) ferma(giro.attuale);
          giro.attuale = null;
          giro.timer = setTimeout(passoGiro, 900);
        }, a._p.punti.length ? 9500 : a._p.anteprimaVideo ? 5200 : 6300);
      }
      function alCentro() {
        var meta = window.innerHeight / 2, scelta = null, d = Infinity;
        inVista.forEach(function (a) {
          if (a.hidden) return;
          var r = a.getBoundingClientRect();
          var x = Math.abs(r.top + r.height / 2 - meta);
          if (x < d) { d = x; scelta = a; }
        });
        inVista.forEach(function (a) { if (a !== scelta) ferma(a); });
        if (scelta) muovi(scelta);
      }

      carte.forEach(function (a) {
        function dove(e) {
          var R = $(".opera__img", a).getBoundingClientRect();
          a._px = Math.max(0, Math.min(1, (e.clientX - R.left) / (R.width || 1)));
          a._py = Math.max(0, Math.min(1, (e.clientY - R.top) / (R.height || 1)));
        }
        a.addEventListener("mouseenter", function (e) { dove(e); sotto = a; fermaGiro(); muovi(a); });
        a.addEventListener("mouseleave", function (e) {
          dove(e);
          if (sotto === a) sotto = null;
          ferma(a);
          if (conMouse) riprendiGiro(1600);
        });
        a.addEventListener("focus", function () { muovi(a); });
        a.addEventListener("blur", function () { ferma(a); });
      });

      if (risparmio || !("IntersectionObserver" in window)) return;
      var soglia = conMouse ? 0.6 : 0.7;
      var oss = new IntersectionObserver(function (voci) {
        voci.forEach(function (v) {
          var i = inVista.indexOf(v.target);
          var dentro = v.isIntersecting && v.intersectionRatio >= soglia;
          if (dentro && i < 0) inVista.push(v.target);
          if (!dentro && i >= 0) {
            inVista.splice(i, 1);
            if (v.target !== sotto) ferma(v.target);
          }
        });
        if (!conMouse) alCentro();
        else if (!giro.timer && !giro.attuale && !sotto) riprendiGiro(1200);
      }, { threshold: [0, 0.6, 0.7, 1] });
      carte.forEach(function (a) { oss.observe(a); });

      if (conMouse) {
        document.addEventListener("visibilitychange", function () {
          if (document.hidden) fermaGiro(); else riprendiGiro(1200);
        });
      } else {
        var attesa = false;
        window.addEventListener("scroll", function () {
          if (attesa) return;
          attesa = true;
          requestAnimationFrame(function () { attesa = false; alCentro(); });
        }, { passive: true });
      }
    }

    /* ---------- la composizione di ogni categoria (sul computer) ----------
       Tutti i lavori di una categoria insieme nello schermo, interi e mai tagliati: fra le disposizioni possibili
       (a righe, oppure uno grande a sinistra e gli altri a righe accanto) si sceglie quella che usa meglio lo spazio. */
    function righePossibili(n, max) {
      if (!n) return [[]];
      var out = [];
      for (var k = 1; k <= Math.min(n, max); k++) righePossibili(n - k, max).forEach(function (r) { out.push([k].concat(r)); });
      return out;
    }
    /* altezza di un blocco di righe largo w: a * w + b */
    function bloccoRighe(pezzi, righe, g, gr) {
      var a = 0, b = (righe.length - 1) * gr, i = 0, R = [];
      righe.forEach(function (m) {
        var q = pezzi.slice(i, i + m), s = 0, c = 0;
        i += m;
        q.forEach(function (x) { s += x.r; c = Math.max(c, x.c); });
        a += 1 / s; b += c - (m - 1) * g / s;
        R.push({ q: q, s: s, c: c, m: m });
      });
      return { a: a, b: b, R: R };
    }
    function posaRighe(B, x0, w, g, gr, out) {
      var y = 0;
      B.R.forEach(function (r) {
        var h = (w - (r.m - 1) * g) / r.s, x = x0;
        r.q.forEach(function (p) { out.push({ p: p, x: x, y: y, w: h * p.r, h: h }); x += h * p.r + g; });
        y += h + r.c + gr;
      });
      return y - gr;
    }
    function componi(pezzi, W, H, g, gr) {
      var n = pezzi.length, migliore = null;
      function prova(pos, w, alto) {
        if (pos.some(function (q) { return !(q.w > 0) || !(q.h > 0); })) return;
        var area = 0, stretto = Infinity, largo1 = 0, piccola = Infinity, grande = 0;
        pos.forEach(function (q) { var k = q.w * q.h; area += k; piccola = Math.min(piccola, k); grande = Math.max(grande, k); stretto = Math.min(stretto, q.w); largo1 = Math.max(largo1, q.w); });
        var voto = area * Math.pow(Math.min(1, w / W), 1.1);
        if (stretto < 190) voto *= Math.pow(stretto / 190, 3);
        if (n > 1 && largo1 > W * 0.68) voto *= 0.35;
        if (grande > piccola * 5) voto *= Math.pow(piccola * 5 / grande, 0.35);      /* niente giganti accanto ai francobolli */
        voto *= Math.pow(pos[0].w * pos[0].h / grande, 0.3);      /* il primo lavoro è il più importante: meglio se è fra i grandi */
        if (alto > H + 1) voto *= Math.pow(H / alto, 3);
        if (!migliore || voto > migliore.voto) migliore = { voto: voto, pos: pos, alto: alto, w: w };
      }
      if (n > 9) {                                         /* tanti lavori: righe da tre, e si scorre */
        var tre = [], k = n;
        while (k > 0) { tre.push(Math.min(3, k)); k -= 3; }
        var T = bloccoRighe(pezzi, tre, g, gr), pt = [], at = posaRighe(T, 0, W, g, gr, pt);
        return { pos: pt, alto: at, w: W };
      }
      righePossibili(n, 4).forEach(function (righe) {
        var B = bloccoRighe(pezzi, righe, g, gr), w = Math.min(W, (H - B.b) / B.a), pos = [];
        if (w < 240) w = W;
        prova(pos, w, posaRighe(B, 0, w, g, gr, pos));
      });
      if (n >= 3) righePossibili(n - 1, 2).forEach(function (righe) {
        var uno = pezzi[0], B = bloccoRighe(pezzi.slice(1), righe, g, gr);
        /* il grande e il blocco accanto finiscono alla stessa altezza */
        var w2 = ((W - g) / uno.r + uno.c - B.b) / (B.a + 1 / uno.r), alto = B.a * w2 + B.b, w1;
        if (alto > H) { alto = H; w2 = (H - B.b) / B.a; }
        w1 = (alto - uno.c) * uno.r;
        if (w1 < 200 || w2 < 160) return;
        var pos = [{ p: uno, x: 0, y: 0, w: w1, h: w1 / uno.r }];
        posaRighe(B, w1 + g, w2, g, gr, pos);
        prova(pos, w1 + g + w2, alto);
      });
      return migliore;
    }
    function disponi() {
      $$(".categoria__lavori").forEach(function (box) {
        var carte = $$(".opera", box);
        if (!largo()) {
          if (box._composta) { box._composta = false; box.style.height = ""; carte.forEach(function (a) { a.style.left = a.style.top = a.style.width = ""; a.style.removeProperty("--foto"); a.classList.remove("opera--breve", "opera--lato"); }); }
          return;
        }
        var W = box.clientWidth, H = Math.max(420, Math.min(window.innerHeight - 76 - 74, W * 0.62));
        if (!W || !carte.length) return;
        box._composta = true;
        var g = Math.round(Math.max(18, Math.min(34, W * 0.022))), E;
        /* le didascalie cambiano altezza con la larghezza: si misura e si ricompone, finché ci stanno tutte.
           Prima con tutti i testi; poi i lavori venuti stretti perdono la frase, e si ricompone */
        var gr = Math.round(g * 1.05), alte;
        var componiCon = function () {
          for (var giro = 0; giro < 6; giro++) {
            var pezzi = carte.map(function (a, i) { return { a: a, r: parseFloat(a.style.getPropertyValue("--r")) || 4 / 3, c: alte[i] }; });
            E = componi(pezzi, W, H, g, gr);
            E.pos.forEach(function (q) {
              var s = q.p.a.style;
              s.left = q.x.toFixed(1) + "px"; s.top = q.y.toFixed(1) + "px"; s.width = q.w.toFixed(1) + "px";
              q.p.a._larga = q.w;
            });
            var vere = carte.map(function (a) { return $(".opera__testo", a).offsetHeight + 9; });
            if (giro && vere.every(function (v, i) { return v <= alte[i] && v > alte[i] - 2; })) break;
            alte = vere.map(function (v, i) { return giro > 2 ? Math.max(v, alte[i]) : v; });
          }
        };
        carte.forEach(function (a) { a.classList.remove("opera--breve", "opera--lato"); });
        /* pochi lavori, tutti in piedi: sotto le foto resterebbe mezzo schermo vuoto, così il testo va di fianco a ciascuna */
        var n = carte.length, forme = carte.map(function (a) { return parseFloat(a.style.getPropertyValue("--r")) || 4 / 3; });
        if (n <= 3 && forme.every(function (q) { return q < 0.9; })) {
          var somma = forme.reduce(function (q, k) { return q + k; }, 0), vuoto = g * (n - 1) + 16 * n;
          var hf = Math.min(H + 40, (W - vuoto - 185 * n) / somma);
          if (hf > H * 0.84) {
            var lato = Math.min(300, (W - vuoto - hf * somma) / n), xx = 0;
            carte.forEach(function (a, i) {
              var w = hf * forme[i];
              a.classList.add("opera--lato");
              a.style.setProperty("--foto", w.toFixed(1) + "px");
              a.style.left = xx.toFixed(1) + "px"; a.style.top = "0px"; a.style.width = (w + 16 + lato).toFixed(1) + "px";
              xx += w + 16 + lato + g;
            });
            box.style.height = Math.ceil(hf) + "px";
            return;
          }
        }
        alte = carte.map(function () { return 70; });
        componiCon();
        for (var volte = 0; volte < 4; volte++) {
          var intere = carte.filter(function (a) { return !a.classList.contains("opera--breve"); });
          var strette = intere.filter(function (a) { return a._larga < 300; });
          /* se una delle piccole perde la frase, o se così non si sta in una schermata, la perdono tutte le piccole insieme */
          if (n > 2 && (E.alto > H + 1 || strette.some(function (a) { return a !== carte[0]; })))
            strette = intere.filter(function (a) { return a !== carte[0] || a._larga < 300; });
          if (!strette.length) break;
          strette.forEach(function (a) { a.classList.add("opera--breve"); });
          alte = carte.map(function (a) { return $(".opera__testo", a).offsetHeight + 9; });
          componiCon();
        }
        box.style.height = Math.ceil(E.pos.reduce(function (m, q) { return Math.max(m, q.y + q.p.a.offsetHeight); }, 0)) + "px";
      });
    }

    /* una freccia fatta di punti, che scende a ondate */
    function frecciaPunti() {
      var F = ["...#...", "...#...", "...#...", "...#...", "#..#..#", ".#.#.#.", "..###..", "...#..."], NS = "http://www.w3.org/2000/svg";
      var s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", "0 0 35 40"); s.setAttribute("class", "freccia"); s.setAttribute("aria-hidden", "true");
      F.forEach(function (r, y) {
        r.split("").forEach(function (q, x) {
          if (q !== "#") return;
          var c = document.createElementNS(NS, "circle");
          c.setAttribute("cx", x * 5 + 2.5); c.setAttribute("cy", y * 5 + 2.5); c.setAttribute("r", 1.9);
          c.style.animationDelay = (y * 0.09 - 2) + "s";
          s.appendChild(c);
        });
      });
      return s;
    }

    function carta(p, numero, prima) {
      var img = p.copertina ? seManca(el("img", { src: p.copertina, alt: "", decoding: "async" })) : null;
      var breve = testo(trad(p.raw, "breve"));
      var tecnica = prima ? datoDi(p, "tecnica") : "";
      var a = el("a", { class: "opera" + (prima ? " opera--prima" : ""), href: "#" + p.slug, "data-chiave": p.chiave }, [
        el("div", { class: "opera__img" }, [img]),
        el("div", { class: "opera__testo" }, [
          el("span", { class: "opera__num", text: due(numero) }),
          el("h4", { class: "opera__titolo", text: titoloDi(p) }),
          el("span", { class: "opera__anno", text: p.anno }),
          breve ? el("p", { class: "opera__breve", text: breve }) : null,
          tecnica ? el("p", { class: "opera__tecnica", text: tecnica }) : null,
          prima ? el("span", { class: "opera__vai", text: t("vediProgetto") }) : null
        ])
      ]);
      if (img) {
        var misura = function () {
          if (img.naturalWidth && img.naturalHeight) proporzioneCopertina(a, img.naturalWidth / img.naturalHeight);
        };
        if (img.complete && img.naturalWidth) misura(); else img.addEventListener("load", misura);
      }
      a._p = p;
      return a;
    }

    function disegnaPortfolio() {
      var g = $("#griglia");
      g.textContent = "";
      if (!progetti.length) {
        g.appendChild(el("p", { class: "vuoto", text: t("vuoto") }));
        return;
      }
      var n = 0;
      CATEGORIE.forEach(function (c, k) {
        var descr = testo(trad(c.raw, "descrizione")), prossima = CATEGORIE[k + 1];
        var box = el("div", { class: "categoria__lavori" });
        /* con un numero dispari di lavori il primo esce grande, con il testo accanto; gli altri vanno a coppie */
        var primo = c.lavori.length % 2 === 1;
        var fila = null;
        c.lavori.forEach(function (p, i) {
          var grande = primo && i === 0;
          var a = carta(p, ++n, grande);
          if (grande) { box.appendChild(a); return; }
          if (!fila || fila.children.length >= 2) { fila = el("div", { class: "fila" }); box.appendChild(fila); }
          fila.appendChild(a);
        });
        g.appendChild(el("section", { class: "categoria", id: c.id, "aria-labelledby": c.id + "-t" }, [
          el("header", { class: "categoria__testa" }, [
            el("h3", { class: "categoria__nome", id: c.id + "-t", text: nomeCategoria(c) }),
            el("span", { class: "categoria__conta", text: due(k + 1) + "/" + due(CATEGORIE.length) }),
            descr ? el("p", { class: "categoria__testo", text: descr }) : null
          ]),
          box,
          el("a", {
            class: "categoria__avanti", href: prossima ? "#" + prossima.id : "#contatti",
            onclick: function (e) {
              e.preventDefault();
              if (prossima) vaiACategoria(prossima.id);
              else $("#contatti").scrollIntoView({ behavior: calma ? "auto" : "smooth", block: "end" });
            }
          }, [frecciaPunti(), el("span", { text: prossima ? nomeCategoria(prossima) : t("contatti") })])
        ]));
      });
      sommaFile();
      preparaAnimazioni();
    }
    /* cambiando lingua si riscrivono i testi delle schede, senza ridisegnarle */
    function testiPortfolio() {
      $$(".opera").forEach(function (a) {
        var p = a._p;
        if (!p) return;
        function metti(sel, v) { var x = $(sel, a); if (x) x.textContent = v; }
        metti(".opera__titolo", titoloDi(p));
        metti(".opera__breve", testo(trad(p.raw, "breve")));
        metti(".opera__tecnica", datoDi(p, "tecnica"));
        metti(".opera__vai", t("vediProgetto"));
      });
      CATEGORIE.forEach(function (c, k) {
        var sez = document.getElementById(c.id);
        if (!sez) return;
        $(".categoria__avanti span", sez).textContent = CATEGORIE[k + 1] ? nomeCategoria(CATEGORIE[k + 1]) : t("contatti");
        var x = $(".categoria__nome", sez);
        if (x) x.textContent = nomeCategoria(c);
        x = $(".categoria__testo", sez);
        if (x) x.textContent = testo(trad(c.raw, "descrizione"));
      });
      disegnaIndiceCategorie();
      disponi();
    }

    /* ---------- about ---------- */
    /* ---------- la grafica dell'about ----------
       Il ritratto a retino e, sopra, le tre condizioni dell'immagine di cui parla il testo:
       la luce che la costruisce, l'errore che la altera, il corpo che le sta davanti.
       Ogni condizione è un riquadro vivo con i suoi cavi, e agisce davvero sul ritratto:
       la luce lo fa esistere solo dove arriva, l'errore ne fa slittare le righe, il corpo lo dissolve
       (muovendo il puntatore sul ritratto succede lo stesso; da fermi si ricompone).
       Sono tre e restano tre: non dipendono da quanti lavori ci sono nel portfolio. */
    var CONDIZIONI = ["luce", "errore", "corpo"], CAVI = 4;
    var RW = 520, RH = 594;            /* il ritratto, in punti di retino */
    var RM = 110, GW = RW + RM, GH = RH + 2 * RM;   /* la tela è più grande del ritratto: i punti che volano via non trovano un bordo */
    var reteCavi = null, ritratti = {}, blu = null;
    function grana() {                 /* una trama di soglie senza disegno visibile (rumore blu, 64 × 64) */
      if (!blu) {
        var s = atob("rHE0y/YXmljXkUApeq4Vo+sDk7Uyng7oK0Sv8segYho1ksM+Arp6j8+mPNol9YVY8Ue7YCatONxgh5wzW2rTAybiVH0/aytJBexfnwjbWC1wPuEbg05tkHq+ajaPAvysf9Ig+U+YN9xkBMaRrkQIpNcXnDP5bAWl6gzxzx+V8oRh/pwJw7LyeLuGIOLIOoP5z51c9NGtIsv7CR3Xg0LhUZoLXnbNa/IORYLubVHidCE8icd64s6XRLUpU3+uEcc+jbsc1ogh3qIV0XFSj7dmDrMhejgI5mI8mFXrpSlavG8u7LWiKBTBW521HzMRmcy5/W4BSxxUhhl1ZrzgR3QvswZJbjJdTZI6ZaxD/zAb5kaJUcKnjUm8ErOASM109Q/HPd6LRdiFrOIqdta/9mKAMFyp65C3KtrD/JM7AveeWep736LsrPsAxS3vD7+md5nK7gXbZSn4eNcx4mUGsZEho3wYVgbwOlAa/4tWokIEseUVRNRlovRcNBHTqCWH2hTOJDnCDX/Oc1fll4BgA9lWJKo0cpnHDVejjiTDnTblTNVj/a1vvXqWZ8k4FGrgKIxQlr8nOQ1zroBN7V5wvk9qp4lUZZQrGkGKtCNNzjf2bECA/RTkQITuaRdD/1gZa4S2K4/MMx7lqABJ3bCVx3X60At48YTLQ+QFn4sczTKXP+/IEPZI5ryh1glo3aCHsBmTwF23Tx6xNc7ouHWHz/JBAekTSJ5e0i72vIAL80sbO2iiWN4YmbokaMY+tOIM/Ri3c5rUsW1e8zV6+RdFKcbqDNIriKXWlHIATZcL3Syjv12XeMH3hRBVjHAmYDKGp7vpL7NKa/pUjtj4LXdXgaxgLEJ+BDQghhJSq8KP5ndiUqFJa+sJYvsowqdgOq9SDnLfNVPYJWy3Q6HP7KvC2VsFfx/HigKrMht8Swmk7EeP3tGk+Vfip9qYyyc8WbgRNNx89SA7yHlEV+B+I/fHgJMi+qayCDuT8d4KOR1PeBTwlEjbnD7szWDowJVl1SbEAWwfvRWRwnVJB2XwcAmm/Zi8AayO35oXvPAPjtZrFew+y2UWgu1ixhutfmmb5I8/KdFj/hRxJ4GiDzix9BZxnDjyUTHqYzsm/rd/35PVgSVpQs4vcVawMoOePLVKMZ1btEuLLdBFn3hOLFz+ugPJbaK2djStXL3fRnXRVodCt+Ncr4VyC7GHzhigQC4aS8lV74YbX8D5BtpnH9JxCOTAdQTa6b1uINwC577RhkYwWPUPUMQHkvRRC4/8IqgGyS9+GdKXxtxM8WxU6F+sv+w5B6rXluYSQIlQ6qld+JiHHv2iNxOYVvyIqDmSECGm17B/3SSJ4kPMnh20azDYYeuTTv4IQ14gqC+ZAsiKDHabZLVzMkp9pNAndcULLctRrkIqgmGsegu0MF5t81V27mYbOplg7xl8KWY6xuOaS3gfo2q8KeWhgA7Uuns14FD6H43jFvwit2rumbhGjzt9FmbcxFDR9T3FSM0Y2K9Bw5cIjPu/SKlstdfriVYBgb/4DN49q3iNNvtpQI73I7Np0y1Gxl2fy1QENmAQ/92i8bgD63CVGibhapHrgJwMJ+E1zk10LADPN1MKpHT1QhatN49YxBLyUrPJ4FYTYkijEYG6pwJ7iT70kN6uJIFsGl/SjTKlDbaIU6EEJLtM+2J+pFrpstuggvaVwhQvss9e52/SJYRk1gBzFymt7MHakz3yWeY22hBsvhx5TtTAVbIoQHlY+UfadO801Fo6c43KuB0PhSNnE1rlIkZi25gfiiufSrXtMZtJwJSBnm8xegfKcBqQT++v0i6l6j6WCDPtm+XAH8xmKr8WsHz3qOcGMUlt9MBDkskxcquH/3lN72u+BPUUdcwd6Tz0TQTQH1PptiqfzmYll0dcC4VmyvZyhRNOlAqtgJs/X5MPwWgZ163jlNM3qfzfTLgF1DjICKU9339XlECnil0kZtw2uf+HqmNK+wp5wxNy4Py8KRelRdur0G3zNOAC/8riRitSlkCCJF8Dd1cMfReP7Wgoklu2Gcszq9poBuOxDcaNpV5BmRU43IWsP/SItzicUNeOWbgAYyQ9ilu2UIsib4TyocV0/lCi7bsommTFPqFSvhXogkn5YyLD/itRffhzFu99CePSdCK8XDHkVKcgfgRvOeV8MP2+ougadtWjOa0G214gDLfJFYtGz+ewMPgbe+KpbC6cdZEPTIW605y2MUrLJ2zBUJEA650YyQjZZPHFrvgeyZhTgg9JyCloDu9YuDLPius4ZS7ebIQeTteGX81FCvLTvAjY7KA4bxNA16hZleiyLqP5yGlMf5FuRTCUFUmgZhFB7HDaqpD2vUbeeJUVbKhKfa/2njoH8nSlASmxmDmIUyVAWrN5G+WSYIcC3h1DhA5aPXwrtNb6Jr7pzlqEKt6xi88hNmEEfjGdHMhO+D/jAdWSDlK5x1uSQsHwcd4eY8mm94ou0L9V8Cdr/Xu+Y/bXjRvgphI6XquKeA2z7j13wl4Ln7jkUtGwXInqJYG9nCpyXSHZd6oSMuNmD41K/bd8Fm3jAmZGpAnETTugD6s1cLnwZUfC8QOcHU41ataXA/VLLvt5Q5cT+m0IObJjEVbF+7VF7C2K/s+btlXTLqAF2zRNrpkh+4A2sJMi6VXOmUsFyySVh3VS0uO7/6IZUyWpbZHWF2nuJj7A2qBy0OiONBiEzJhkGEtvIzyDGsN1XJTtg8Y91I9u4MwN1XOJKhjnf59X3A7nK2c/gQfGjuXMg+k8wK6IyKd8kFAt/gVDqt5npTkD4MKB6gar9Wnlr0Mjvgth9BC3Khdf9LREwflfsDBAtG42p8m1kCdZdEJkNLYJWiJNAjNZ0AzirVuGIHpNCfB1VrM/n1q82UiXEDb51lSkLHpIV+6oe5swZwTdkXTT9Ba//Ud7FffZrvAcpnoU3qDzZd2c6h5oRhSWyLn005vAKIz4IdMzj3QqWcyJexiOb83hnMKIPVHGHYSkOxFTIIViAYsin2EKmksvv9X8SpVyzX+4RXWz9b597TprL1wcQtinEHtqDfsboe8AqWO68TmyBx5o2QDmbvzYTrrqxKjkl07Y6lXRPHDqgACLVyfFPzAa+g4qhzeeJtRTFpOvhG/rYEzJ5qlFxH61TOMtRBHnT4T/NbQnkROuWiZ8mWpFLM2vcDGrg7ojx2KfObFp7wyrjVyZ1VHKXwBxpOYL/cozFbaaLYdW3WY71x5ylNGgaiOUqVp20Ui+N47uDjP1B3sbPMMJ8xnijlQQ2ecevIPYUePEaugUkvyx34pAuHdL35EB9j69CJgTL4td/Q3BflzbyEUL855jggbScMiyXo3e+l1/k2hIpDT0rER2lAVdn3MjOQStQnsdNEzEKmGeI1nDf2vWJHb0uezKnrFTNfMDtS7sgMQc5an2Q6FLIdSmUbudEtsqxXcUz2wq+E3MMv5FuYSh81m72WkOfffPBeqsQR2k6F2uR4JtBEB6JuKKP6RvFJA7USxYlhll5X8TN3MmRem0U/5fmoYHwYGm3xmPDufSL3HMJZ2J7qYckjqGZ/rSTjOOGdAoUaka1rpnmR7RTt9ksNVzuNvFLor/wJjtA8uIN6cF1j/osFs4IGOyxnxhHE6QEjznUr9CblXcvCsSlnsHw/+eY93pk/VKEsdZ+3m6JZv5CSJ5PQG1V0Fo2K1ieR1skSS5TxvYne1wPfJSmK/32n+qZAMt1rDyDaJzyV+03W4/DrY2hlowcajpLIULN+oSiUnmkPCmcd8OIIwxUvfTwe5+MWr5kArOiBGkLQHAaEUKxv+UdxdfMX1M5DvyJaVUhe53H8QMzoAFtESXxKhbQc1rM17LTyeazn7xuhCfQQtL4aXJeUMsVrlJ3HboOiOi5Fg1tt+fw43RIa0Cg0cT5iyV1E2voT79jtRkGvZu136/oweyFIL3N6tcR5bhKK+LZBWWAVyz5H38JcqNV9GCuW8aikcj7AZE/JpawJHVZrnKXQP3a+BhIlM1d+RJAI8sHP2Y4kZpvAjldRbIboJY+rfOPPMfw6cXZJoHa6j7D5Mr1PVnglNxtGUW6XAw+pw6GatDgisTlMHbprsonVbgtmZSd4gi2ZFVxC38PgjWNRxzK1OH3Ws0kj/qvjIdRGDtTp7BFanKN9kriT/PTwl57Yxy45u38EhzFwr0hs2tEO0+0sUx76g8Gp6BsmCl8L2Z56rVd5xL9wzTsUyA4a/HNnqyCkDhkg/2fK8NobshsFcovxA3VsuI6ZtbQmceOXSDoQ1ZuARhy23rStsijE96A2dGE7wJJ8pyhl0Q83GXAojgJlt17idfncVV4PNkgdxEzmf82HkFKDu1yn3hlfG+TCP1cESbfvgojQC/ahHMQSbFjvE5YemjVN8posQjVdoXaPqW00yFvR1HdCU6kBLwpQCTTR+gYqttGvksB7NYL9uMqhLT408QsNRZNumXruL+oFjfp3yMtRw3/41kPtCgSbs8xwSlbDnQ7gOYyVouwW026LGKvfPR5FWMpkrUbhjJYzj6IIgwvXdDofp0K1V/NQ9wHi7SQgLGeEi7Bu52LvKpfhwwt/wNqoxntv941kuaHX5aL0ENTJUywmURiP6bAue2dqTFW5XmHw2FudMZZde0hk+7+Vtt7ZmqGNuDspEJVuSMYttSfeYu300WrQeJ+bjSEcfhdySAAtrreDaqRH1Uk0hnBjrzaarIYUoKp8JGlfTLDZcW3CZS0Go0TxxgzCdv9UOeFpU/XB6EoEHkJWE9cvGdZan9uZ1AHrXPI+G9Giza7bPVF06OJ9079ovrIwRgO3augzO5iQrzlufCOtmaEK/EdinLunPVwzVpzFSj3QhQhhs4Vs1vX/hQlFtr8Z/IEXsog57NNe+zd5tqMXzgpinZ6kah+2E/eyekcf2Ft04zBuhX9wGj8Q6Q97p8GJKuLMHZkhPnKqyFFcMMMoc9YJCpWEH/chKBVAYdylm6TcaOZlQgcccSsdi9WAAXRGnvgdSoaIlIJWNRdioL6DTK+ERt67JKiwnVOKPkfNisBftMHeXCAbBfwOij2EL8EZ0c8Aq90QPhT50ZR43PrOEgwV6QHzjhs5Tdq9CdR7KIZ1kffwZdMMZ77ktu9ShHzHC5NtCZaC/cliFGjCxzqobmbkKCqjeQfS32buQzY3uWL6MSQf6+DH0yFD3sXSBx1wGnvZvM+6VouSGaAGG4mFch4GIMeO+LUDv30GK44wE4XrQv/ptb665ki8Ui77YM+FXK5nicUW/N88CCB4zE/k8+7d4oO3QbQeFZr9A8ixjwoYP4tEckvQqsbw9+GVCVzSHVeRHcJEUVuzwFgZpM1T2KbgexKdkYWp9JbLPjMqATlngQjFPTlvEPjy3/ct0KeS3DkhbZo16E5cUzqPrCafJIjL9QZ8h2+NRXpt1dFHUmutxK8GSHqucsHvpUGHphu80vabDnCoPBT3nHG0q+qeZBUQ=="), i;
        blu = new Float32Array(4096);
        for (i = 0; i < 4096; i++) blu[i] = (s.charCodeAt(i) + 0.5) / 256;
      }
      return blu;
    }
    function caricaRitratto(quale, fatto) {
      if (ritratti[quale]) { fatto(ritratti[quale]); return; }
      var im = new Image();
      im.onload = function () {
        var c = document.createElement("canvas"); c.width = RW; c.height = RH;
        var x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = false;
        x.drawImage(im, 0, 0, RW, RH);
        try {
          var d = x.getImageData(0, 0, RW, RH).data, b = new Uint8Array(RW * RH);
          /* in alto la fotografia è tagliata: lì il ritratto finisce a punti, non con una riga */
          var g = grana();
          for (var i = 0; i < b.length; i++) {
            var y = (i / RW) | 0, x1 = i % RW;
            b[i] = d[i * 4 + 3] > 127 && (y > 22 || g[(y & 63) * 64 + (x1 & 63)] < (y + 0.5) / 22) ? 1 : 0;
          }
          ritratti[quale] = b; fatto(b);
        } catch (e) { /* resta il ritratto fermo, disegnato dal foglio di stile */ }
      };
      im.src = "immagini/profilo/ritratto-" + quale + ".png";
    }

    /* un riquadro: una funzione che dà la quantità di rosso in ogni punto, e la trama che la fa diventare retino */
    function riquadro(cv, campo) {
      var r = { w: 0, h: 0, im: null, v: null };
      r.misura = function () {
        var s = Math.max(1, cv.clientWidth / 380), w = Math.round(cv.clientWidth / s), h = Math.round(cv.clientHeight / s);
        if (!w || !h || (w === r.w && h === r.h)) return;
        r.w = cv.width = w; r.h = cv.height = h;
        r.im = cv.getContext("2d").createImageData(w, h); r.v = new Float32Array(w * h); r.dati = null;
      };
      r.disegna = function (ora, p, forza) {
        r.misura();
        if (!r.im) return;
        campo(r, ora, p, forza);
        var g = grana(), px = new Uint32Array(r.im.data.buffer), x, y, i = 0;
        for (y = 0; y < r.h; y++) for (x = 0; x < r.w; x++, i++) px[i] = r.v[i] > g[(y & 63) * 64 + (x & 63)] ? 0xFF1B24E3 : 0;
        cv.getContext("2d").putImageData(r.im, 0, 0);
      };
      return r;
    }
    /* luce: una lampada che gira fra dischi e aste, e le ombre che proiettano */
    function campoLuce(r, ora, p) {
      var w = r.w, h = r.h, A = w / h, lx = p ? p[0] * A : A * (0.5 + 0.38 * Math.cos(ora * 0.55)), ly = p ? p[1] : 0.5 + 0.34 * Math.sin(ora * 0.83);
      var O = [], a = ora * 0.16, j, c = A / 2;
      O.push(c + 0.62 * Math.cos(a), 0.5 + 0.2 * Math.sin(a), 0.155, c - 0.66 * Math.cos(a), 0.5 - 0.2 * Math.sin(a), 0.1);
      for (j = -3; j <= 3; j++) O.push(c + j * 0.085 * Math.cos(a * 1.7 + 1), 0.5 + j * 0.105 * Math.sin(a * 1.7 + 1), 0.026);
      for (var y = 0, i = 0; y < h; y++) for (var x = 0; x < w; x++, i++) {
        var X = x / h, Y = y / h, dx = X - lx, dy = Y - ly, d2 = dx * dx + dy * dy, v = 1.15 / Math.pow(1 + d2 / 0.3, 1.1);
        for (j = 0; j < O.length; j += 3) {
          var ox = O[j] - lx, oy = O[j + 1] - ly, k = d2 > 0 ? (ox * dx + oy * dy) / d2 : 0, rr = O[j + 2];
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          var qx = ox - k * dx, qy = oy - k * dy, q = qx * qx + qy * qy;
          if (q < rr * rr) { v *= 0.05; break; }
        }
        r.v[i] = v;
      }
    }
    /* errore: gli occhi del ritratto come su uno schermo che perde il segnale */
    function campoErrore(occhi) {
      return function (r, ora, p, forza) {
        var w = r.w, h = r.h, x, y, i;
        if (!r.dati) {
          if (!occhi.naturalWidth) { r.v.fill(0); return; }
          var c = document.createElement("canvas"); c.width = w; c.height = h;
          var cx = c.getContext("2d", { willReadFrequently: true }), s = Math.max(w / occhi.naturalWidth, h / occhi.naturalHeight), lw = w / s, lh = h / s;
          cx.imageSmoothingQuality = "high";
          cx.drawImage(occhi, (occhi.naturalWidth - lw) / 2, (occhi.naturalHeight - lh) / 2, lw, lh, 0, 0, w, h);
          var d = cx.getImageData(0, 0, w, h).data; r.dati = new Float32Array(w * h);
          for (i = 0; i < w * h; i++) r.dati[i] = 0.95 * Math.pow(d[i * 4] / 255, 1.9);
        }
        var g = grana(), passo = Math.floor(ora * 11), ciclo = (ora % 4.2) / 4.2, scossa = Math.max(forza, ciclo > 0.8 ? 1 : 0.05), sl = Math.max(3, Math.round(h / 17));
        for (y = 0; y < h; y++) {
          var f = Math.floor(y / sl), n = g[((passo * 7 + f * 13) & 4095)], m = g[((passo * 31 + f * 57 + 900) & 4095)], sp = 0;
          if (n < 0.42 * scossa) sp = (m - 0.5) * w * 0.5 * scossa;
          if (p) { var q = 1 - Math.min(1, Math.abs(y / h - p[1]) * 3.2); sp += (p[0] - 0.5) * w * 0.9 * q * q; }
          sp += Math.sin(y * 0.5 + ora * 7) * 1.2 * scossa;
          sp = Math.round(sp);
          for (x = 0; x < w; x++) { var sx = ((x - sp) % w + w) % w; r.v[y * w + x] = r.dati[y * w + sx]; }
        }
      };
    }
    /* corpo: chi guarda, come lo vede un sensore di profondità; segue il puntatore e lascia una scia */
    function campoCorpo(r, ora, p) {
      var w = r.w, h = r.h, A = w / h, i = 0;
      if (!r.scia || r.scia.length !== w * h) { r.scia = new Float32Array(w * h); r.px = null; }
      var vx = p ? p[0] * A : A * (0.5 + 0.34 * Math.sin(ora * 0.42)), vs = p ? 1 - p[1] : 0.5 + 0.5 * Math.sin(ora * 1.1);
      r.px = r.px === null ? vx : r.px + (vx - r.px) * 0.16; r.su = r.su === undefined ? vs : r.su + (vs - r.su) * 0.14;
      var passo = Math.sin(ora * 3.2) * 0.05 * (p ? Math.min(1, Math.abs(vx - r.px) * 8) : 1), B = [], lato;
      function osso(ax, ay, bx, by, rr) { B.push(r.px + ax, ay, bx - ax, by - ay, (bx - ax) * (bx - ax) + (by - ay) * (by - ay) || 1e-6, rr); }
      var dx = passo * 0.6;
      osso(dx, 0.2, dx, 0.25, 0.088);                                  /* testa e collo */
      osso(dx * 0.6, 0.3, 0, 0.45, 0.045);
      osso(-0.12, 0.475, 0.12, 0.475, 0.062);                          /* spalle e busto */
      osso(-0.06, 0.55, -0.045, 1.1, 0.105); osso(0.06, 0.55, 0.045, 1.1, 0.105);
      for (lato = -1; lato <= 1; lato += 2) {
        var an = 1.38 - 1.75 * r.su + passo * lato * 2, ex = lato * (0.155 + 0.25 * Math.cos(an)), ey = 0.48 + 0.25 * Math.sin(an), an2 = an - 0.25 - 1.0 * r.su;
        var mx = ex + lato * 0.22 * Math.cos(an2), my = ey + 0.22 * Math.sin(an2);
        osso(lato * 0.155, 0.48, ex, ey, 0.046); osso(ex, ey, mx, my, 0.034);
        osso(mx, my, mx + lato * 0.06 * Math.cos(an2 - 0.15), my + 0.06 * Math.sin(an2 - 0.15), 0.037);
      }
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++, i++) {
        var X = x / h, Y = y / h, m = 9;
        for (var j = 0; j < B.length; j += 6) {
          var qx = X - B[j], qy = Y - B[j + 1], k = (qx * B[j + 2] + qy * B[j + 3]) / B[j + 4];
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          qx -= k * B[j + 2]; qy -= k * B[j + 3];
          var d = Math.sqrt(qx * qx + qy * qy) - B[j + 5];
          if (d < m) m = d;
        }
        var v = m < 0 ? Math.min(0.97, 0.5 - m * 7) : 0, eco = m >= 0 ? 0.3 * Math.exp(-m * 2.4) * (0.5 + 0.5 * Math.cos(m * 40 - ora * 3.4)) : 0;
        r.scia[i] = Math.max(v, r.scia[i] * 0.9);
        r.v[i] = Math.max(r.scia[i], eco);
      }
    }

    function disegnaRete() {
      var box = $("#about-rete");
      if (!box) return false;
      var attiva = D.grafica === true || D.grafica === "true";
      box.hidden = !attiva;
      box.textContent = "";
      reteCavi = null;
      if (!attiva) return false;
      var NS = "http://www.w3.org/2000/svg", occhi = new Image(), punta = [null, null, null], scelta = -1, sola = -1, riposo = 0;
      var campi = [campoLuce, campoErrore(occhi), campoCorpo], quadri = [], gruppi = [], parole;

      var figura = el("div", { class: "rete__figura", role: "img", "aria-label": t("ritratto", { n: NOME || FIRMA }) });
      var tessere = CONDIZIONI.map(function (c, i) {
        var cv = el("canvas", { "aria-hidden": "true" });
        var b = el("button", { class: "rete__condizione", type: "button" }, [el("span", { class: "rete__cat", text: t("condizione_" + c) }), cv]);
        quadri.push(riquadro(cv, campi[i]));
        b.addEventListener("pointermove", function (e) {
          var R = cv.getBoundingClientRect();
          punta[i] = [Math.max(0, Math.min(1, (e.clientX - R.left) / R.width)), Math.max(0, Math.min(1, (e.clientY - R.top) / R.height))];
        });
        b.addEventListener("pointerleave", function () { punta[i] = null; });
        ascolta(b, i);
        b.tela = cv;
        return b;
      });
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "rete__cavi"); svg.setAttribute("aria-hidden", "true");
      parole = t("parole").split(" ").map(function (x, i) { var s = el("span", { text: x }); ascolta(s, i); return s; });
      box.appendChild(el("div", { class: "rete__condizioni" }, tessere)); box.appendChild(svg); box.appendChild(figura);
      box.appendChild(el("p", { class: "rete__parole" }, parole));

      /* passandoci sopra si accende finché si resta; con un tocco o da tastiera, per qualche secondo */
      function ascolta(x, i) {
        x.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { clearTimeout(riposo); scegli(i); } });
        x.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") scegli(-1); });
        x.addEventListener("click", function () { scegli(i); clearTimeout(riposo); riposo = setTimeout(function () { scegli(-1); }, 5000); });
      }
      function scegli(i) { scelta = i; if (i >= 0) sola = -1; accendi(); }
      function accendi() {
        var q = scelta >= 0 ? scelta : sola;
        gruppi.forEach(function (g, i) { g.classList.toggle("rete__acceso", i === q); });
        parole.forEach(function (s, i) { s.classList.toggle("rete__accesa", i === q); });
        tessere.forEach(function (b, i) { b.classList.toggle("rete__condizione--accesa", i === q); });
      }

      var cavi = [];
      tessere.forEach(function () {
        var g = document.createElementNS(NS, "g"), k, a, b;
        svg.appendChild(g); gruppi.push(g);
        for (k = 0; k < CAVI; k++) {
          a = document.createElementNS(NS, "path"); b = document.createElementNS(NS, "path");
          a.setAttribute("class", "rete__cavo"); b.setAttribute("class", "rete__segnale");
          g.appendChild(a); g.appendChild(b); cavi.push([a, b]);
        }
      });
      reteCavi = function () {
        var R = box.parentNode.getBoundingClientRect(), F = figura.getBoundingClientRect(), tot = cavi.length;
        if (!R.width) return;
        svg.setAttribute("viewBox", "0 0 " + R.width + " " + R.height);
        cavi.forEach(function (c, i) {
          var T = tessere[Math.floor(i / CAVI)].tela.getBoundingClientRect(), u = i / (tot - 1);
          var x0 = T.left - R.left + T.width * ((i % CAVI) + 0.5) / CAVI, y0 = T.bottom - R.top;
          /* i punti d'arrivo seguono la curva dei capelli, da sinistra a destra */
          var x1 = F.left - R.left + F.width * (0.45 + 0.36 * u), y1 = F.top - R.top + F.height * (0.035 + 0.17 * u * u);
          var giu = y1 - y0, d = "M" + x0.toFixed(1) + " " + y0.toFixed(1) + "C" + x0.toFixed(1) + " " + (y0 + giu * 0.75).toFixed(1) + " " + (x1 + (x0 - x1) * 0.12).toFixed(1) + " " + (y1 - giu * 0.7).toFixed(1) + " " + x1.toFixed(1) + " " + y1.toFixed(1);
          c[0].setAttribute("d", d); c[1].setAttribute("d", d);
          c[1].style.setProperty("--l", Math.ceil(c[0].getTotalLength()));
          c[1].style.animationDelay = (-(i * 1.7) % 6) + "s";
        });
        if (calma) fermi();
      };

      /* ---------- il ritratto vivo ---------- */
      var tela = el("canvas", { class: "rete__tela" }), piccola = document.createElement("canvas"), pc = piccola.getContext("2d");
      piccola.width = GW; piccola.height = GH;
      var im = pc.createImageData(GW, GH), px = new Uint32Array(im.data.buffer), ROSSO = 0xFF1B24E3, inchiostro = 0, punti = null, tema = "";
      var peso = [0, 0, 0], sporco = true, mano = { x: 0, y: 0, forza: 0, dentro: false }, riga = new Int16Array(RH);
      figura.addEventListener("pointermove", function (e) {
        var R = figura.getBoundingClientRect(), x = (e.clientX - R.left) / R.width * RW, y = (e.clientY - R.top) / R.height * RH;
        if (mano.dentro) mano.forza = Math.min(1, mano.forza + Math.hypot(x - mano.x, y - mano.y) * 0.014);
        mano.x = x; mano.y = y; mano.dentro = true; sola = -1;
      });
      figura.addEventListener("pointerleave", function () { mano.dentro = false; });
      function cambiaTema() {
        tema = temaAttuale();
        inchiostro = tema === "scuro" ? 0xFFE9EBEB : 0xFF000000;
        caricaRitratto(tema === "scuro" ? "luce" : "ombra", function (b) {
          if (temaAttuale() !== tema) return;
          punti = b; sporco = true;
        });
      }
      function dissolvi(ora, cx, cy, raggio, forza, nascosti) {
        /* i punti vicini al corpo se ne vanno, e tornano quando si ferma; restituisce quelli da non ridisegnare */
        var g = grana(), x0 = Math.max(0, Math.floor(cx - raggio)), x1 = Math.min(RW - 1, Math.ceil(cx + raggio)), y0 = Math.max(0, Math.floor(cy - raggio)), y1 = Math.min(RH - 1, Math.ceil(cy + raggio));
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
          var i = y * RW + x, j = (y + RM) * GW + x;
          if (!px[j] || nascosti[i]) continue;
          var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d >= raggio) continue;
          var k = 1 - d / raggio, f = forza * Math.min(1, k * 1.9) * 92, a = g[(y & 63) * 64 + (x & 63)], b = g[((y + 29) & 63) * 64 + ((x + 17) & 63)], c = g[((y + 11) & 63) * 64 + ((x + 41) & 63)];
          if (f < 1) continue;
          nascosti[i] = 1;
          volo.push(x + (dx / (d || 1) * 0.55 + (a - 0.5) * 1.9) * f * c * 1.7 + Math.sin(ora * 3 + a * 9) * f * 0.06, y + (dy / (d || 1) * 0.55 + (b - 0.5) * 1.9) * f * c * 1.7 - f * 0.15, px[j], f * c > 7 ? 1 : 0);
        }
      }
      var volo = [], nascosti = new Uint8Array(RW * RH);
      function ritratto(ora) {
        if (temaAttuale() !== tema) cambiaTema();
        if (!punti) return;
        var q = scelta >= 0 ? scelta : sola, i, x, y, g = grana();
        for (i = 0; i < 3; i++) peso[i] += ((q === i ? 1 : 0) - peso[i]) * 0.13;
        mano.forza *= 0.93;
        var fermo = peso[0] < 0.01 && peso[1] < 0.01 && peso[2] < 0.01 && mano.forza < 0.012;
        if (fermo && !sporco) return;
        sporco = !fermo;
        /* luce */
        var wl = peso[0] < 0.01 ? 0 : peso[0], pl = punta[0], lx = pl ? pl[0] * RW : RW * (0.52 + 0.3 * Math.cos(ora * 1.1)), ly = pl ? pl[1] * RH : RH * (0.45 + 0.24 * Math.sin(ora * 1.6));
        /* errore */
        var we = peso[1] < 0.01 ? 0 : peso[1], passo = Math.floor(ora * 12), pe = punta[1];
        for (y = 0; y < RH; y++) {
          var s = 0;
          if (we) {
            var f = Math.floor(y / 9), n = g[(passo * 7 + f * 13) & 4095], m = g[(passo * 31 + f * 57 + 900) & 4095];
            if (n < 0.34) s = (m - 0.5) * 210 * we;
            if (pe) { var z = 1 - Math.min(1, Math.abs(y / RH - pe[1]) * 4); s += (pe[0] - 0.5) * 380 * z * z * we; }
          }
          riga[y] = s;
        }
        px.fill(0);
        for (y = 0; y < RH; y++) {
          i = (y + RM) * GW;
          var sp = riga[y], tinta = Math.abs(sp) > 14 ? ROSSO : inchiostro;
          for (x = 0; x < RW; x++, i++) {
            var sx = x - sp, on = sx >= 0 && sx < RW ? punti[y * RW + sx] : 0;
            if (on && wl) { var ax = x - lx, ay = y - ly, L = 1.5 / (1 + (ax * ax + ay * ay) / 9000) - 0.12; if (1 - (1 - L) * wl < g[(y & 63) * 64 + (x & 63)]) on = 0; }
            px[i] = on ? tinta : 0;
          }
        }
        /* corpo */
        if (peso[2] > 0.01 || mano.forza > 0.012) {
          volo.length = 0; nascosti.fill(0);
          if (peso[2] > 0.01) {
            var pp = punta[2], bx = pp ? pp[0] * RW : RW * (0.5 + 0.34 * Math.sin(ora * 1.25)), by = pp ? RH * (0.2 + 0.6 * pp[1]) : RH * (0.46 + 0.12 * Math.cos(ora * 1.7));
            dissolvi(ora, bx, by, 150, peso[2], nascosti);
          }
          if (mano.forza > 0.012) dissolvi(ora, mano.x, mano.y, 120, mano.forza, nascosti);
          for (i = 0; i < nascosti.length; i++) if (nascosti[i]) px[(((i / RW) | 0) + RM) * GW + i % RW] = 0;
          for (i = 0; i < volo.length; i += 4) {
            x = Math.round(volo[i]); y = Math.round(volo[i + 1]) + RM;
            if (x >= 0 && x < GW && y >= 0 && y < GH) px[y * GW + x] = volo[i + 3] ? ROSSO : volo[i + 2];
          }
        }
        pc.putImageData(im, 0, 0);
        var sc = Math.max(1, Math.min(3, Math.ceil(figura.clientWidth * (window.devicePixelRatio || 1) / RW)));
        if (tela.width !== GW * sc) { tela.width = GW * sc; tela.height = GH * sc; }
        var tc = tela.getContext("2d"); tc.imageSmoothingEnabled = false;
        tc.clearRect(0, 0, tela.width, tela.height); tc.drawImage(piccola, 0, 0, tela.width, tela.height);
        if (!tela.parentNode) { figura.appendChild(tela); figura.classList.add("rete__figura--viva"); }
      }

      function fermi() { quadri.forEach(function (r, i) { r.disegna([2.2, 1, 1.9][i], null, 0); }); }
      occhi.onload = function () { if (calma) fermi(); };
      occhi.src = "immagini/profilo/occhi.jpg";

      var ultimo = 0, ora = 0, prossima = 1.6, giro = 0, inVista = false;
      function anima(ms) {
        if (!inVista || !box.contains(svg)) { inVista = false; return; }
        requestAnimationFrame(anima);
        if (ms - ultimo < 31) return;
        ora += Math.min(0.1, (ms - ultimo) / 1000); ultimo = ms;
        /* se nessuno tocca niente, ogni tanto una condizione agisce da sola */
        if (scelta < 0 && !mano.dentro && ora > prossima) {
          if (sola < 0) { sola = giro++ % 3; prossima = ora + 2.6; } else { sola = -1; prossima = ora + 3.4; }
          accendi();
        } else if (scelta >= 0 || mano.dentro) { prossima = ora + 3; if (sola >= 0) { sola = -1; accendi(); } }
        quadri.forEach(function (r, i) { r.disegna(ora, punta[i], scelta === i || sola === i ? 1 : 0); });
        ritratto(ora);
      }
      if (!calma && "IntersectionObserver" in window) {
        new IntersectionObserver(function (v) {
          var si = v[v.length - 1].isIntersecting;
          if (si && !inVista) { inVista = true; ultimo = performance.now(); requestAnimationFrame(anima); } else if (!si) inVista = false;
        }).observe(box.parentNode);
      } else calma = true;

      requestAnimationFrame(reteCavi);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (reteCavi) reteCavi(); });
      if ("ResizeObserver" in window) new ResizeObserver(function () { if (reteCavi && box.contains(svg)) reteCavi(); }).observe(box.parentNode);
      return true;
    }

    function disegnaAbout() {
      var rete = disegnaRete();
      var c = testo(trad(D, "citazione")).replace(/^["“«]+|["”»]+$/g, "");
      var q = $("#citazione");
      /* una tua foto, se c'è, prende il posto della frase */
      var foto = rete ? "" : relativo(D.foto), fig = $("#about-foto");
      if (rete) c = "";
      $(".about").classList.toggle("about--rete", rete);
      if (fig) {
        fig.hidden = !foto;
        if (foto) { var im = $("img", fig); im.src = foto; im.alt = NOME || FIRMA; c = ""; }
      }
      q.textContent = c ? "“" + c + "”" : "";
      q.hidden = !c;
      var box = $("#about-testo");
      box.textContent = "";
      var righe = lista(trad(D, "about"));
      righe.forEach(function (x) { box.appendChild(el("p", { text: x.replace(/R-esistenze/g, "R\u2060-\u2060esistenze") })); });
      $("#about").hidden = !rete && !c && !foto && !righe.length;
      var m = $("#menu-about");
      if (m) { m.textContent = ""; if (righe.length) m.appendChild(el("p", { text: righe[0] })); if (righe[1]) m.appendChild(el("p", { text: (righe[1].match(/^[\s\S]*?[.:](?=\s|$)/) || [righe[1]])[0].replace(/:$/, ".") })); }
    }

    /* ---------- curriculum ---------- */
    function anniDi(v) {
      var a = testo(v.anni);
      if (LINGUA === "en") {
        if (testo(v.anni_en)) return testo(v.anni_en);
        a = a.replace(/\boggi\b/gi, "present").replace(/\bin corso\b/gi, "present");
      }
      return a;
    }
    function disegnaCv() {
      var box = $("#cv");
      /* cambiando lingua restano aperte le stesse sezioni */
      var aperte = $$(".cv__sezione", box).map(function (d) { return d.open; });
      box.textContent = "";
      var k = 0;
      (Array.isArray(D.curriculum) ? D.curriculum : []).forEach(function (s) {
        if (!s) return;
        var voci = (Array.isArray(s.voci) ? s.voci : []).filter(function (v) { return v && testo(v.testo); });
        if (!voci.length) return;
        var conAnni = voci.some(function (v) { return testo(v.anni); });
        box.appendChild(el("details", { class: "cv__sezione", open: (aperte.length ? aperte[k++] : k++ === 0 && largo()) ? true : null }, [
          el("summary", null, [el("span", { text: testo(trad(s, "sezione")) }), el("span", { class: "cv__segno", "aria-hidden": "true" })]),
          el("ul", { class: "cv__voci" + (conAnni ? "" : " cv__voci--semplice") }, voci.map(function (v) {
            var righe = String(trad(v, "testo")).split("\n").map(testo).filter(Boolean);
            return el("li", { class: "cv__voce" }, [
              el("span", { class: "cv__anni", text: anniDi(v) }),
              el("span", { class: "cv__testo" }, righe.map(function (r, j) {
                return el("span", { class: j === 0 ? "cv__riga cv__riga--prima" : "cv__riga", text: r });
              }))
            ]);
          }))
        ]));
      });
      var link = $("#link-cv"), cv = relativo(trad(D, "cv"));
      if (cv) { link.setAttribute("href", cv); link.hidden = false; }
      else link.hidden = true;
      disegnaIndiceCv();
    }
    /* nell'indice, accanto a «curriculum»: le sue sezioni e il pdf */
    function disegnaIndiceCv() {
      var ul = $("#indice-cv");
      if (!ul) return;
      ul.textContent = "";
      $$(".cv__sezione").forEach(function (d, i) {
        var nome = $("summary > span", d);
        ul.appendChild(el("li", null, [el("a", {
          href: "#curriculum", text: nome ? nome.textContent : "",
          onclick: function (e) { e.preventDefault(); apriCv(i); }
        })]));
      });
      var link = $("#link-cv");
      if (link && !link.hidden) {
        ul.appendChild(el("li", null, [el("a", { class: "menu__pdf", href: link.getAttribute("href"), target: "_blank", rel: "noopener", text: t("scaricaCvBreve") })]));
      }
    }
    /* apre una sezione del curriculum e ci porta */
    function apriCv(i) {
      function fai() {
        var d = $$(".cv__sezione")[i];
        if (!d) return;
        d.open = true;
        d.scrollIntoView({ behavior: calma ? "auto" : "smooth", block: "start" });
      }
      if (vista !== "home" || (largo() && paginaAperta() !== "curriculum")) { dopoPercorso = fai; location.hash = "curriculum"; return; }
      if (location.hash !== "#curriculum" && history.replaceState) history.replaceState(null, "", "#curriculum");
      fai();
    }

    /* ---------- contatti ---------- */
    function disegnaContatti() {
      var email = testo(D.email);
      var a = $("#email");
      if (email) {
        a.textContent = email;
        a.setAttribute("href", "mailto:" + email);
      } else {
        $(".contatti__email").hidden = true;
      }

      ["#social", "#lato-social"].forEach(function (sel) {
        var social = $(sel);
        if (!social) return;
        social.textContent = "";
        [["instagram", "Instagram"], ["linkedin", "LinkedIn"]].forEach(function (s) {
          var url = testo(D[s[0]]);
          if (url) social.appendChild(el("li", null, [el("a", { href: url, target: "_blank", rel: "noopener", text: s[1] })]));
        });
        social.hidden = !social.children.length;
      });
      /* l'email anche nella pagina d'ingresso */
      var latoEmail = $("#lato-email");
      if (latoEmail) {
        latoEmail.hidden = !email;
        if (email) { latoEmail.textContent = email; latoEmail.setAttribute("href", "mailto:" + email); }
      }

      var mc = $("#menu-contatti");
      if (mc) {
        mc.textContent = "";
        if (email) mc.appendChild(el("a", { class: "menu__email", href: "mailto:" + email, text: email }));
        if ($("#social").children.length) mc.appendChild($("#social").cloneNode(true)).removeAttribute("id");
      }

      /* la mailing list: compare quando nel pannello c'è il nome dell'account Buttondown */
      var modulo = $("#lista"), conto = testo(D.mailing_list).replace(/^.*buttondown\.(?:com|email)\//i, "").replace(/[^\w.-]/g, "");
      if (modulo) {
        modulo.hidden = !conto;
        if (conto) modulo.setAttribute("action", "https://buttondown.com/api/emails/embed-subscribe/" + conto);
      }

      $("#copyright").textContent = "© " + new Date().getFullYear() + " " + (NOME || FIRMA);
    }
    function preparaContatti() {
      var a = $("#email"), copia = $("#copia-email");
      copia.addEventListener("click", function () {
        var email = testo(D.email);
        function fatto() {
          copia.textContent = t("copiato");
          setTimeout(function () { copia.textContent = t("copia"); }, 1600);
        }
        function seleziona() {
          var r = document.createRange();
          r.selectNodeContents(a);
          var s = window.getSelection();
          s.removeAllRanges();
          s.addRange(r);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(fatto, seleziona);
        } else {
          seleziona();
        }
      });
      var modulo = $("#lista");
      if (modulo) modulo.addEventListener("submit", function () {
        var piede = $("#lista-piede");
        piede.setAttribute("data-t", "listaFatto");
        piede.textContent = t("listaFatto");
        piede.classList.add("lista__piede--fatto");
      });
      var su = $("#torna-su");
      if (su) su.addEventListener("click", function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: calma ? "auto" : "smooth" });
      });
    }

    /* ---------- lettore video ---------- */
    function riconosciVideo(url) {
      var u = testo(url), m;
      m = u.match(/drive\.google\.com\/file\/d\/([\w-]{10,})/) || u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]{10,})/);
      if (m) return { tipo: "incorporato", src: "https://drive.google.com/file/d/" + m[1] + "/preview", fonte: "Google Drive" };
      m = u.match(/(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
      if (m) return { tipo: "incorporato", src: "https://www.youtube-nocookie.com/embed/" + m[1] + "?rel=0", fonte: "YouTube" };
      m = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/);
      if (m) return { tipo: "incorporato", src: "https://player.vimeo.com/video/" + m[1] + "?dnt=1" + (m[2] ? "&h=" + m[2] : ""), fonte: "Vimeo" };
      if (/\.(mp4|m4v|webm|mov|ogv)(\?.*)?$/i.test(u) || /^https?:\/\//i.test(u)) return { tipo: "file", src: u };
      return { tipo: "sconosciuto", src: u };
    }

    function tipoMime(src) {
      var e = (src.split("?")[0].split(".").pop() || "").toLowerCase();
      return { mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", ogv: "video/ogg" }[e] || null;
    }

    function rapporto(formato) {
      var m = testo(formato).match(/^(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)$/);
      return m ? parseFloat(m[1]) / parseFloat(m[2]) : 0;
    }

    function lettore(voce, p) {
      var v = riconosciVideo(voce.file);
      var titolo = titoloVideo(voce), notaV = notaVideo(voce), righeV = testoVideo(voce);
      var cornice = el("div", { class: "video__cornice" });
      /* titolo, nota e testo stanno sopra il video a cui si riferiscono */
      var testaV = titolo || notaV || righeV.length ? el("header", { class: "video__testa" }, [
        titolo ? el("h2", { class: "video__titolo", text: titolo }) : null,
        notaV ? el("p", { class: "video__sottotitolo", text: notaV }) : null
      ].concat(righeV.map(function (x) { return el("p", { class: "video__testo", text: x }); })).filter(Boolean)) : null;
      var figura = el("figure", { class: "video" }, [testaV, cornice].filter(Boolean));
      /* nessun video supera l'85% dell'altezza dello schermo */
      function proporzione(x) {
        cornice.style.aspectRatio = String(x);
        figura.style.maxWidth = "calc(85vh * " + x.toFixed(4) + ")";
        if (x < 1) figura.classList.add("video--verticale");
      }
      var r = rapporto(voce.formato);
      if (r) proporzione(r);
      var didascalia = [];

      if (v.tipo === "file") {
        var video = el("video", { controls: true, playsinline: true, preload: "metadata", poster: voce.anteprima || p.copertina || null });
        var fonte = el("source", { src: v.src, type: tipoMime(v.src) });
        video.appendChild(fonte);
        var play = el("button", { class: "video__play", type: "button", "aria-label": t("riproduci") + (titolo ? ": " + titolo : "") }, [el("span", { "aria-hidden": "true" })]);
        play.addEventListener("click", function () { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); });
        video.addEventListener("play", function () { play.hidden = true; });
        video.addEventListener("loadedmetadata", function () {
          if (r || !video.videoWidth || !video.videoHeight) return;
          proporzione(video.videoWidth / video.videoHeight);
        });
        /* se il video non parte: il file manca, oppure c'è ma questo browser non lo legge */
        fonte.addEventListener("error", function () {
          function mostra(c) {
            cornice.textContent = "";
            cornice.className = "video__cornice video__cornice--vuota";
            cornice.appendChild(el("p", { class: "video__avviso" }, c));
          }
          var manca = [t("videoNonTrovato", { src: v.src })];
          if (!window.fetch) { mostra(manca); return; }
          fetch(v.src, { method: "HEAD" }).then(function (risp) {
            mostra(risp.ok ? [t("nonRiproduce"), el("a", { href: v.src, target: "_blank", rel: "noopener", text: t("apriFile") })] : manca);
          }, function () { mostra(manca); });
        });
        cornice.appendChild(video);
        cornice.appendChild(play);
      } else if (v.tipo === "incorporato") {
        cornice.appendChild(el("iframe", {
          src: v.src, title: t("video") + ": " + (titolo || titoloDi(p)), loading: "lazy",
          allow: "autoplay; fullscreen; picture-in-picture; encrypted-media", allowfullscreen: true,
          referrerpolicy: "strict-origin-when-cross-origin"
        }));
        didascalia.push(el("a", { class: "video__link", href: voce.file, target: "_blank", rel: "noopener", text: t("apriSu", { fonte: v.fonte }) }));
      } else {
        cornice.className = "video__cornice video__cornice--vuota";
        cornice.appendChild(el("p", { class: "video__avviso", text: t("linkVideo", { src: v.src }) }));
      }
      if (didascalia.length) figura.appendChild(el("figcaption", { class: "video__nota" }, didascalia));
      return figura;
    }

    /* ---------- galleria e lightbox ---------- */
    var lb = { lista: [], i: 0, origine: null, titolo: "" };

    function galleria(p) {
      var box = el("div", { class: "lavoro__galleria" + (p.immagini.length === 1 ? " lavoro__galleria--una" : "") });
      var titolo = titoloDi(p);
      p.immagini.forEach(function (src, i) {
        var img = seManca(el("img", { src: src, alt: titolo + ", " + t("immagine") + " " + (i + 1), loading: i < 3 ? "eager" : "lazy", decoding: "async" }));
        var b = el("button", { class: "foto", type: "button", "aria-label": t("apriImmagine", { n: i + 1, m: p.immagini.length }) }, [img]);
        b.addEventListener("click", function () { apriLightbox(p, i, b); });
        /* la prima immagine, se è orizzontale, occupa tutta la larghezza;
           se dopo ne resta una sola, le due immagini stanno una sotto l'altra, centrate */
        if (i === 0 && p.immagini.length > 1) {
          var larga = function () {
            if (img.naturalWidth <= img.naturalHeight * 1.2) return;
            b.classList.add("foto--larga");
            if (p.immagini.length === 2) box.classList.add("lavoro__galleria--una");
          };
          if (img.complete && img.naturalWidth) larga(); else img.addEventListener("load", larga);
        }
        box.appendChild(b);
      });
      return box;
    }

    /* ---------- sequenza ----------
       Le fotografie appese in fila, come su una parete: quella al centro è in piena luce,
       le altre restano in penombra. Si scorre col dito, con le frecce o cliccando su quella accanto;
       un clic su quella al centro la apre a tutto schermo. */
    function sequenza(p) {
      var titolo = titoloDi(p), n = p.immagini.length, qui = 0, meta = -1, arrivo = 0;
      var note = testo(trad(p.raw, "didascalie")).split(/\n+/).map(testo);
      var pezzi = p.immagini.map(function (src, i) {
        var img = seManca(el("img", { src: src, alt: titolo + ", " + (note[i] || t("immagine") + " " + (i + 1)), loading: i < 3 ? "eager" : "lazy", decoding: "async", draggable: "false" }));
        return el("button", { class: "sequenza__pezzo", type: "button", "aria-label": t("apriImmagine", { n: i + 1, m: n }) }, [img]);
      });
      var fila = el("div", { class: "sequenza__fila", tabindex: "-1" }, pezzi);
      var conta = el("span", { class: "sequenza__conta" });
      var nota = el("span", { class: "sequenza__didascalia" });
      var indietro = el("button", { class: "sequenza__freccia", type: "button", "aria-label": t("immPrec") }, [el("span", { "aria-hidden": "true", text: "←" })]);
      var avanti = el("button", { class: "sequenza__freccia", type: "button", "aria-label": t("immSucc") }, [el("span", { "aria-hidden": "true", text: "→" })]);
      function segna(i) {
        qui = i;
        pezzi.forEach(function (b, k) {
          b.classList.toggle("sequenza__pezzo--qui", k === i);
          if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
        });
        conta.textContent = due(i + 1) + " / " + due(n);
        nota.textContent = note[i] || "";
        indietro.disabled = i === 0;
        avanti.disabled = i === n - 1;
      }
      /* Il punto guardato scorre insieme alla fila: parte dal centro della prima immagine e arriva
         al centro dell'ultima, così la parete resta sempre piena, anche agli estremi. */
      function mezzo(b) { return b.offsetLeft + b.offsetWidth / 2; }
      function corsa() {
        return { max: Math.max(1, fila.scrollWidth - fila.clientWidth), da: mezzo(pezzi[0]), a: mezzo(pezzi[n - 1]) };
      }
      function vaiA(i) {
        i = Math.max(0, Math.min(n - 1, i));
        var c = corsa();
        meta = i;
        clearTimeout(arrivo); arrivo = setTimeout(function () { meta = -1; }, 900);
        fila.scrollTo({ left: c.max * (mezzo(pezzi[i]) - c.da) / Math.max(1, c.a - c.da), behavior: calma ? "auto" : "smooth" });
        segna(i);
      }
      function centro() {
        var c = corsa(), punto = c.da + (c.a - c.da) * fila.scrollLeft / c.max, m = 0, d = Infinity;
        pezzi.forEach(function (b, k) {
          var x = Math.abs(mezzo(b) - punto);
          if (x < d) { d = x; m = k; }
        });
        if (meta >= 0) { if (m === meta) meta = -1; return; }   // durante lo scorrimento comandato resta accesa la meta
        if (m !== qui) segna(m);
      }
      /* a mano ferma la fila si assesta sull'immagine scelta */
      var posa = 0, tocco = false;
      function assesta() { clearTimeout(posa); if (!tocco) posa = setTimeout(function () { vaiA(qui); }, 180); }
      var attesa = 0;
      fila.addEventListener("touchstart", function () { tocco = true; meta = -1; clearTimeout(posa); }, { passive: true });
      ["touchend", "touchcancel"].forEach(function (x) { fila.addEventListener(x, function () { tocco = false; assesta(); }, { passive: true }); });
      fila.addEventListener("wheel", function () { meta = -1; }, { passive: true });
      fila.addEventListener("scroll", function () {
        if (meta < 0) assesta();
        if (attesa) return;
        attesa = requestAnimationFrame(function () { attesa = 0; centro(); });
      }, { passive: true });
      pezzi.forEach(function (b, i) {
        b.addEventListener("click", function () { if (i === qui) apriLightbox(p, i, b); else vaiA(i); });
      });
      indietro.addEventListener("click", function () { vaiA(qui - 1); });
      avanti.addEventListener("click", function () { vaiA(qui + 1); });
      var box = el("section", { class: "sequenza", "aria-label": t("immaginiLavoro") }, [
        fila,
        el("div", { class: "sequenza__piede" }, [conta, nota, el("span", { class: "sequenza__comandi" }, [indietro, avanti])])
      ]);
      box.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); vaiA(qui + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); vaiA(qui - 1); }
      });
      segna(0);
      return box;
    }

    function mostraImmagine() {
      var img = $("#lightbox-img");
      img.src = lb.lista[lb.i];
      img.alt = lb.titolo + ", " + t("immagine") + " " + (lb.i + 1);
      $("#lightbox-conta").textContent = (lb.i + 1) + " / " + lb.lista.length;
      var piu = lb.lista.length > 1;
      $("#lightbox-prec").hidden = !piu;
      $("#lightbox-succ").hidden = !piu;
    }
    function apriLightbox(p, i, origine) {
      lb.lista = p.immagini; lb.i = i; lb.origine = origine; lb.titolo = titoloDi(p);
      mostraImmagine();
      $("#lightbox").hidden = false;
      radice.classList.add("blocca");
      $("#lightbox-chiudi").focus();
    }
    function chiudiLightbox() {
      if ($("#lightbox").hidden) return;
      $("#lightbox").hidden = true;
      radice.classList.remove("blocca");
      if (lb.origine && document.body.contains(lb.origine)) lb.origine.focus();
    }
    function scorri(d) {
      if (lb.lista.length < 2) return;
      lb.i = (lb.i + d + lb.lista.length) % lb.lista.length;
      mostraImmagine();
    }

    function preparaLightbox() {
      var box = $("#lightbox");
      $("#lightbox-chiudi").addEventListener("click", chiudiLightbox);
      $("#lightbox-prec").addEventListener("click", function () { scorri(-1); });
      $("#lightbox-succ").addEventListener("click", function () { scorri(1); });
      box.addEventListener("click", function (e) { if (e.target === box) chiudiLightbox(); });
      var x0 = null;
      box.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
      box.addEventListener("pointerup", function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 50) scorri(dx < 0 ? 1 : -1);
      });
      document.addEventListener("keydown", function (e) {
        if (box.hidden) return;
        if (e.key === "Escape") { e.preventDefault(); chiudiLightbox(); }
        else if (e.key === "ArrowRight") scorri(1);
        else if (e.key === "ArrowLeft") scorri(-1);
        else if (e.key === "Tab") {
          var f = $$("button", box).filter(function (b) { return !b.hidden; });
          var i = f.indexOf(document.activeElement);
          e.preventDefault();
          f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
        }
      });
    }

    /* ---------- pulsante per scaricare un file (per esempio un PDF) ---------- */
    function pulsanteScarica(p) {
      if (!p.scarica) return null;
      return el("div", { class: "lavoro__scarica" }, [
        el("a", { class: "bottone", href: p.scarica.file, target: "_blank", rel: "noopener", text: testo(trad(p.scarica.raw, "testo")) || t("scarica") })
      ]);
    }

    /* ---------- libri da sfogliare ----------
       Ogni foglio gira attorno al dorso: davanti ha la pagina di destra,
       dietro quella di sinistra. Le pagine sono sfondi, non immagini da aprire
       o scaricare, e si caricano solo quando ci si avvicina.
       Quando le due pagine affiancate verrebbero troppo piccole (sul telefono, o con le pagine
       orizzontali dei manuali) si vede una pagina alla volta, grande, con un filo della pagina
       accanto: il libro scorre per mostrare l'altra pagina e, dopo quella di destra, si gira il foglio. */
    var PAGINA_MINIMA = 125000;   /* area minima di una pagina (in pixel) per vedere il libro aperto intero */

    function libro(L) {
      var conCopertina = !!L.copertina;
      var titoloL = testo(trad(L.raw, "titolo")), notaL = testo(trad(L.raw, "nota"));
      /* numero pari = pagina di sinistra, se non è indicato il lato */
      var aSinistra = L.lato ? L.lato === "sinistra" : L.prima > 0 && L.prima % 2 === 0;

      /* le facce dei fogli in fila: fronte, retro, fronte, retro... (null = carta bianca) */
      var facce = [];
      if (conCopertina) {
        facce.push({ src: L.copertina, nome: t("copertina"), copertina: true });
        if (!aSinistra) facce.push(null);   /* l'interno della copertina */
      } else if (aSinistra) {
        facce.push(null);
      }
      L.pagine.forEach(function (src, j) {
        var num = L.prima ? L.prima + j : j + 1;
        facce.push({ src: src, nome: t("pagina") + " " + num, numero: num });
      });
      var ultima = L.prima ? L.prima + L.pagine.length - 1 : L.pagine.length;

      var nFogli = Math.ceil(facce.length / 2);
      var min = !conCopertina && aSinistra ? 1 : 0;
      var max = min;
      for (var k = min; k <= nFogli; k++) if (facce[2 * k - 1] || facce[2 * k]) max = k;
      /* pos = fogli già girati; lato = la pagina in vista quando se ne vede una sola */
      var pos = min, lato = "dx", singola = false, rapporto = 0.7;
      function sinistra(p) { return facce[2 * p - 1]; }
      function destra(p) { return facce[2 * p]; }
      /* arrivando a un'apertura: in avanti si comincia da sinistra, all'indietro da destra */
      function latoPer(p, avanzando) {
        if (avanzando) return sinistra(p) ? "sx" : "dx";
        return destra(p) ? "dx" : "sx";
      }

      var volume = el("div", { class: "libro__volume" }, [
        el("div", { class: "libro__base libro__base--sx" }),
        el("div", { class: "libro__base libro__base--dx" })
      ]);
      function faccia(f, lato) {
        var d = el("div", { class: "libro__faccia libro__faccia--" + lato + (f && f.copertina ? " libro__faccia--copertina" : "") });
        if (f) {
          d._src = new URL(f.src, document.baseURI).href;
          d.setAttribute("role", "img");
          d.setAttribute("aria-label", (titoloL ? titoloL + ", " : "") + f.nome);
        }
        return d;
      }
      function caricaFoglio(foglio) {
        if (!foglio || foglio._caricato) return;
        foglio._caricato = true;
        $$(".libro__faccia", foglio).forEach(function (d) {
          if (d._src) d.style.backgroundImage = "url(\"" + d._src.replace(/"/g, "%22") + "\")";
        });
      }
      var fogli = [];
      for (var i = 0; i < nFogli; i++) {
        var foglio = el("div", { class: "libro__foglio" }, [faccia(facce[2 * i], "fronte"), faccia(facce[2 * i + 1], "retro")]);
        fogli.push(foglio);
        volume.appendChild(foglio);
      }

      var box = el("figure", { class: "libro" + (L.lungo ? " libro--lungo" : "") });
      var stato = el("span", { class: "libro__stato", "aria-live": "polite" });
      var prec = el("button", { class: "libro__freccia", type: "button", "aria-label": t("pagPrec"), text: "‹" });
      var succ = el("button", { class: "libro__freccia", type: "button", "aria-label": t("pagSucc"), text: "›" });
      var cursore = L.lungo && max > min ? el("input", { class: "libro__cursore", type: "range", min: String(min), max: String(max), step: "1", value: String(pos), "aria-label": t("vaiPagina") }) : null;
      var scena = el("div", { class: "libro__scena", tabindex: "0", "aria-label": t("libro") + (titoloL ? ": " + titoloL : "") }, [volume]);

      /* si tengono nella pagina solo i fogli vicini a quelli aperti */
      var VICINI = 3;
      function atterra(f, i) {
        f.classList.remove("libro__foglio--in-volo");
        f.style.zIndex = String(i < pos ? i + 1 : nFogli - i);
      }
      function disponi(animato) {
        fogli.forEach(function (f, i) {
          var vicino = i >= pos - VICINI && i < pos + VICINI;
          f.hidden = !vicino;
          if (vicino) caricaFoglio(f);
          var girato = i < pos;
          f.classList.toggle("libro__foglio--girato", girato);
          f.style.zIndex = String(girato ? i + 1 : nFogli - i);
          if (animato === i) {
            f.style.zIndex = String(nFogli + 2);
            f.classList.add("libro__foglio--in-volo");
            clearTimeout(f._atterra);
            f._atterra = setTimeout(function () { atterra(f, i); }, 1000);
          }
        });
        box.classList.toggle("libro--chiuso", conCopertina && pos === 0);
        box.classList.toggle("libro--a-destra", lato === "dx");
        var sx = sinistra(pos), dx = destra(pos);
        var visti = singola ? [lato === "sx" ? sx : dx] : [sx, dx];
        var numeri = visti.filter(function (f) { return f && f.numero; }).map(function (f) { return f.numero; });
        var su = L.lungo ? " " + t("di") + " " + ultima : "";
        stato.textContent = conCopertina && pos === 0 ? t("apriLibro")
          : numeri.length === 2 ? "pp. " + numeri[0] + "–" + numeri[1] + su
          : numeri.length === 1 ? "p. " + numeri[0] + su : "";
        prec.disabled = !puoIndietro();
        succ.disabled = !puoAvanti();
        if (cursore) cursore.value = String(pos);
      }
      function puoAvanti() { return pos < max || (singola && lato === "sx" && !!destra(pos)); }
      function puoIndietro() { return pos > min || (singola && lato === "dx" && !!sinistra(pos)); }
      function gira(d) {
        var nuovo = pos + d;
        if (nuovo < min || nuovo > max) return;
        var mosso = d > 0 ? pos : pos - 1;
        pos = nuovo;
        lato = latoPer(pos, d > 0);
        disponi(mosso);
      }
      /* con una pagina alla volta, prima si passa all'altra pagina dell'apertura, poi si gira */
      function avanti() {
        if (singola && lato === "sx" && destra(pos)) { lato = "dx"; disponi(); return; }
        gira(1);
      }
      function indietro() {
        if (singola && lato === "dx" && sinistra(pos)) { lato = "sx"; disponi(); return; }
        gira(-1);
      }
      function senzaAnimazione(fai) {
        box.classList.add("libro--salto");
        fai();
        void volume.offsetWidth;
        requestAnimationFrame(function () { box.classList.remove("libro--salto"); });
      }
      /* salto di molte pagine (cursore): senza animazione */
      function salta(nuovo, avanzando) {
        nuovo = Math.max(min, Math.min(max, nuovo));
        if (nuovo === pos) return;
        if (Math.abs(nuovo - pos) === 1) { gira(nuovo - pos); return; }
        senzaAnimazione(function () {
          pos = nuovo;
          lato = latoPer(pos, avanzando !== false);
          disponi();
        });
      }
      /* libro aperto intero o una pagina alla volta: dipende da quanto verrebbero grandi le pagine */
      function scegliVista() {
        var w = scena.clientWidth;
        if (!w) return;
        var aperto = Math.min(w, window.innerHeight * 0.74 * 2 * rapporto, 1120);
        var nuova = (aperto / 2) * (aperto / 2 / rapporto) < PAGINA_MINIMA;
        if (nuova === singola) return;
        singola = nuova;
        if (singola) lato = sinistra(pos) ? "sx" : "dx";
        box.classList.toggle("libro--singola", singola);
        senzaAnimazione(function () { disponi(); });
      }
      fogli.forEach(function (f, i) {
        f.addEventListener("transitionend", function (e) {
          if (e.target !== f || e.propertyName !== "transform") return;
          clearTimeout(f._atterra);
          atterra(f, i);
        });
      });
      prec.addEventListener("click", indietro);
      succ.addEventListener("click", avanti);
      if (cursore) cursore.addEventListener("input", function () { salta(parseInt(cursore.value, 10)); });
      var strisciato = 0;
      volume.addEventListener("click", function (e) {
        if (Date.now() - strisciato < 600) return;
        if (conCopertina && pos === 0) { avanti(); return; }
        /* clic sulla metà destra: avanti; sulla sinistra: indietro */
        var r = (singola ? scena : volume).getBoundingClientRect();
        if (e.clientX > r.left + r.width / 2) avanti(); else indietro();
      });
      /* sul telefono si sfoglia anche strisciando il dito */
      var tocco = null;
      scena.addEventListener("touchstart", function (e) {
        tocco = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      }, { passive: true });
      scena.addEventListener("touchend", function (e) {
        if (!tocco || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - tocco.x, dy = e.changedTouches[0].clientY - tocco.y;
        tocco = null;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        strisciato = Date.now();
        if (dx < 0) avanti(); else indietro();
      }, { passive: true });
      scena.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); avanti(); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); indietro(); }
        else if (e.key === "Home") { e.preventDefault(); salta(min); }
        else if (e.key === "End") { e.preventDefault(); salta(max, false); }
      });

      /* le proporzioni della pagina le prendo dalla prima pagina */
      var misura = new Image();
      misura.onload = function () {
        if (!misura.naturalWidth || !misura.naturalHeight) return;
        rapporto = misura.naturalWidth / misura.naturalHeight;
        volume.style.setProperty("--pagina", String(rapporto));
        volume.style.aspectRatio = String(2 * rapporto);
        scegliVista();
      };
      misura.src = L.pagine[0];
      if (window.ResizeObserver) new ResizeObserver(scegliVista).observe(scena);
      else window.addEventListener("resize", scegliVista);

      disponi();
      var nota = [titoloL, notaL].filter(Boolean);
      box.appendChild(scena);
      box.appendChild(el("figcaption", { class: "libro__nota" }, [
        el("span", { class: "libro__titolo", text: nota.join(" · ") }),
        max > min ? el("span", { class: "libro__comandi" }, [prec, stato, succ]) : stato,
        cursore
      ]));
      return el("section", { class: "lavoro__libro", "aria-label": t("libro") + (titoloL ? ": " + titoloL : "") }, [box]);
    }

    /* ---------- pagina del singolo lavoro ---------- */
    var ripristina = false;

    function tornaAlPortfolio(e) {
      e.preventDefault();
      ripristina = true;
      location.hash = "portfolio";
    }

    /* La colonna del testo resta ferma mentre scorrono le immagini,
       ma solo se ci sta tutta nello schermo. */
    function controllaColonna() {
      var c = $(".lavoro__colonna");
      if (!c) return;
      c.classList.toggle("lavoro__colonna--lunga", c.offsetHeight > window.innerHeight - 56);
    }

    function disegnaLavoro(p) {
      var box = $("#lavoro");
      box.textContent = "";
      var n = progetti.length, i = progetti.indexOf(p);
      var prec = progetti[(i - 1 + n) % n], succ = progetti[(i + 1) % n];
      var testi = testoDi(p), breveL = testo(trad(p.raw, "breve"));
      var dati = [["anno", p.anno], ["categoria", p.categoria], ["tecnica", datoDi(p, "tecnica")], ["luogo", datoDi(p, "luogo")], ["crediti", datoDi(p, "crediti")]]
        .filter(function (d) { return d[1]; });

      var colonna = [
        dati.length ? el("dl", { class: "lavoro__dati" }, dati.map(function (d) {
          return el("div", null, [el("dt", { text: t(d[0]) }), el("dd", { text: d[1] })]);
        })) : null,
        testi.length ? el("div", { class: "lavoro__testo" }, testi.reduce(function (out, x) {
          /* un paragrafo che comincia con ## è un titoletto */
          var m = x.match(/^##\s+([^\n]+)(?:\n([\s\S]*))?$/);
          if (!m) { out.push(el("p", { text: x })); return out; }
          out.push(el("h2", { class: "lavoro__sottotitolo", text: m[1] }));
          if (testo(m[2])) out.push(el("p", { text: testo(m[2]) }));
          return out;
        }, [])) : null,
        pulsanteScarica(p)
      ].filter(Boolean);
      var materiali = [p.video.length ? el("div", { class: "lavoro__video" }, p.video.map(function (v) { return lettore(v, p); })) : null]
        .concat(p.libri.map(libro))
        .concat([p.immagini.length && !p.sequenza ? galleria(p) : null])
        .filter(Boolean);

      box.appendChild(el("article", { class: "lavoro pagina" }, [
        el("a", { class: "lavoro__indietro", href: "#portfolio", onclick: tornaAlPortfolio, text: t("tornaPortfolio") }),
        el("header", { class: "lavoro__testa" }, [
          el("p", { class: "lavoro__indice" }, [
            el("span", { text: t("lavoroNdiM", { n: due(i + 1), m: due(n) }) }),
            p.categoria ? el("span", { text: p.categoria }) : null
          ]),
          el("h1", { class: "lavoro__titolo", text: titoloDi(p) }),
          breveL ? el("p", { class: "lavoro__breve", text: breveL }) : null
        ]),
        p.sequenza ? sequenza(p) : null,
        el("div", { class: "lavoro__corpo" + (materiali.length ? "" : " lavoro__corpo--testo") }, [
          colonna.length ? el("div", { class: "lavoro__colonna" }, colonna) : null,
          materiali.length ? el("div", { class: "lavoro__materiali" }, materiali) : null
        ]),
        n > 1 ? el("nav", { class: "lavoro__altri", "aria-label": t("altri") }, [
          el("a", { href: "#" + prec.slug, rel: "prev" }, [el("small", { text: t("precedente") }), el("strong", { text: titoloDi(prec) })]),
          el("a", { href: "#" + succ.slug, rel: "next" }, [el("small", { text: t("successivo") }), el("strong", { text: titoloDi(succ) })])
        ]) : null
      ]));
      document.title = titoloDi(p) + " | " + FIRMA;
      requestAnimationFrame(controllaColonna);
    }

    /* ---------- navigazione: pagina d'ingresso, sezioni e lavori ----------
       Senza nulla dopo # nell'indirizzo si vede la pagina d'ingresso: logo, voci, contatti.
       Scegliendo una voce tutto si stringe dentro il logo e compare la sezione scelta;
       il logo riporta all'ingresso. */
    var vista = "home", posizioneHome = 0, dopoPercorso = null;

    /* scorrimento immediato, anche se la pagina di solito scorre morbida */
    function senzaMorbido(fai) {
      var prima = radice.style.scrollBehavior;
      radice.style.scrollBehavior = "auto";
      fai();
      radice.style.scrollBehavior = prima;
    }
    function vai(y) { senzaMorbido(function () { window.scrollTo(0, y); }); }

    function inIngresso() { return radice.classList.contains("inizio"); }

    /* il passaggio animato fra l'ingresso e il sito, dove il browser lo sa fare */
    var dopoPassaggio = null;
    function finePassaggio() {
      radice.classList.remove("passaggio");
      if (dopoPassaggio) {
        var f = dopoPassaggio;
        dopoPassaggio = null;
        f();
      }
    }
    /* i pezzi della pagina d'ingresso si stringono nel punto dove sta il logo (e tornando ne escono):
       al foglio di stile serve sapere dove sta quel punto rispetto a ognuno */
    function versoIlLogo() {
      var m = parseFloat(getComputedStyle($(".lato")).paddingLeft) || 0;
      var x = m + Math.max(0, (window.innerWidth - 1680) / 2) + 70, y = 38;
      [["nome", ".lato__nome"], ["ruolo", ".lato__ruolo"], ["indice", ".lato__nav"], ["piede", ".lato__piede"]].forEach(function (c) {
        var n = $(c[1]), q = n && n.getBoundingClientRect();
        if (!q) return;
        radice.style.setProperty("--x-" + c[0], (x - q.left).toFixed(1) + "px");
        radice.style.setProperty("--y-" + c[0], (y - q.top).toFixed(1) + "px");
      });
    }
    function passaggio(fai, entrando) {
      if (calma) { fai(); finePassaggio(); return; }
      if (!document.startViewTransition) {
        fai();
        finePassaggio();
        if (entrando) {
          radice.classList.add("entrata");
          setTimeout(function () { radice.classList.remove("entrata"); }, 700);
        }
        return;
      }
      radice.classList.add("passaggio");
      try {
        if (entrando) versoIlLogo();
        var vt = document.startViewTransition(function () { fai(); if (!entrando) versoIlLogo(); });
        vt.finished.then(finePassaggio, finePassaggio);
      } catch (e) {
        fai();
        finePassaggio();
      }
    }

    /* indirizzi di lavori che hanno cambiato titolo: i vecchi link portano ancora al lavoro */
    var VECCHI_INDIRIZZI = {
      "manifesti-per-l-accademia-albertina": "grafiche-per-l-accademia-albertina",
      "fotomontaggi": "laszlo-moholy-nagy-dare-forma-alla-luce"
    };
    function lavoroDa(h) {
      for (var k = 0; k < 2; k++) {
        for (var i = 0; i < progetti.length; i++) if (progetti[i].slug === h) return progetti[i];
        h = VECCHI_INDIRIZZI[h];
        if (!h) break;
      }
      return null;
    }
    function hashAttuale() {
      var h = location.hash.replace(/^#/, "");
      try { h = decodeURIComponent(h); } catch (e) { /* lascia com'è */ }
      return h;
    }

    function chiudiLavoro() {
      $("#lavoro").hidden = true;
      $("#lavoro").textContent = "";
      $("#home").hidden = false;
      $("#curriculum").hidden = false;
      vista = "home";
    }

    function mostraIngresso() {
      chiudiLightbox();
      $$(".opera").forEach(ferma);
      if (vista === "lavoro") chiudiLavoro();
      chiudiMenu();
      radice.classList.add("inizio");
      document.title = TITOLO_BASE;
      posizioneHome = 0;
      vai(0);
    }

    function percorso() {
      var h = hashAttuale();
      if (!h) {
        if (!inIngresso()) passaggio(mostraIngresso, false);
        return;
      }
      if (inIngresso()) {
        passaggio(function () {
          radice.classList.remove("inizio");
          instrada(h, true);
        }, true);
        return;
      }
      instrada(h, false);
    }

    function instrada(h, daIngresso) {
      var p = lavoroDa(h);
      if (p) {
        if (vista === "home" && !daIngresso) posizioneHome = !largo() || paginaAperta() === "portfolio" ? window.scrollY : 0;
        chiudiLightbox();
        $$(".opera").forEach(ferma);
        disegnaLavoro(p);
        $("#home").hidden = true;
        $("#curriculum").hidden = true;
        $("#lavoro").hidden = false;
        vista = "lavoro";
        apriPagina("lavoro");
        radice.classList.remove("testata-via");
        CATEGORIE.forEach(function (c) { if (c.chiave === p.chiave) segnaCategoria(c.id); });
        segnaIndice("portfolio");
        adattaTitolo();
        adattaEmail();
        vai(0);
        disegnaQui();
        return;
      }

      var daLavoro = vista === "lavoro";
      if (daLavoro) chiudiLavoro();
      document.title = TITOLO_BASE;
      vista = "home";
      adattaEmail();

      var bersaglio = document.getElementById(h);
      var sezione = SEZIONI.indexOf(h) >= 0 ? h : "portfolio";
      apriPagina(sezione);
      radice.classList.remove("testata-via");
      disegnaQui();
      disponi();
      if (daIngresso || daLavoro || largo()) segnaIndice(sezione);
      adattaEmail();
      if (ripristina && daLavoro && posizioneHome > 0) vai(posizioneHome);
      else if (largo()) {
        /* sul computer ogni sezione si apre dall'alto */
        if (bersaglio && h !== sezione) senzaMorbido(function () { bersaglio.scrollIntoView(); });
        else vai(0);
      } else if (daIngresso) {
        if (h === "portfolio" || !bersaglio) vai(0);
        else senzaMorbido(function () { bersaglio.scrollIntoView(); });
      } else if (daLavoro) {
        if (bersaglio) bersaglio.scrollIntoView();
        else vai(posizioneHome);
      }
      ripristina = false;
      if (dopoPercorso) {
        var f = dopoPercorso;
        dopoPercorso = null;
        f();
      }
    }

    /* ---------- cambio di lingua: si riscrivono i testi, senza ricaricare la pagina ---------- */
    alCambioLingua = function () {
      testiFissi();
      testiPortfolio();
      disegnaAbout();
      disegnaCv();
      disegnaContatti();
      if (vista === "lavoro") {
        var p = lavoroDa(hashAttuale());
        if (p) { disegnaLavoro(p); adattaTitolo(); }
      } else {
        document.title = TITOLO_BASE;
      }
      adattaEmail();
      disegnaQui();
    };

    /* ---------- avvio ---------- */
    try {
      testiFissi();
      disegnaIndiceCategorie();
      disegnaPortfolio();
      disegnaAbout();
      disegnaCv();
      disegnaContatti();
      preparaContatti();
      preparaLightbox();
      preparaMenu();
      preparaIndice();
      preparaCategorie();
      preparaTestata();
      adattaEmail();
      window.addEventListener("hashchange", percorso);
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      percorso();
      var h = hashAttuale();
      if (vista === "home" && h && document.getElementById(h)) {
        if (!largo()) document.getElementById(h).scrollIntoView();
        if (SEZIONI.indexOf(h) >= 0) segnaIndice(h);
      }

      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { adattaTitolo(); adattaEmail(); controllaColonna(); misuraTestata(); disponi(); });
      window.addEventListener("resize", function () {
        adattaTitolo();
        adattaEmail();
        controllaColonna();
        if (!largo()) chiudiMenu();
        misuraTestata();
        disponi();
      });

      $$(".testata__firma, .lato__firma").forEach(function (a) { a.addEventListener("click", function () { posizioneHome = 0; }); });
    } catch (err) {
      avviso("Qualcosa nei contenuti non torna", [
        String(err && err.message ? err.message : err),
        "Controlla l'ultima modifica fatta nel pannello e ricarica la pagina."
      ]);
      if (window.console) console.error(err);
    }
  }

  carica();
})();
