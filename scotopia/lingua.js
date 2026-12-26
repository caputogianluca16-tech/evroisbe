// Italiano e inglese. La scelta è la stessa del sito: stessa chiave nel browser, e ?lang=en nell'indirizzo.
const CHIAVE='evroisbe-lingua';
const EN={
'Scotopia, la stanza | Gianluca Caputo':'Scotopia, the room | Gianluca Caputo',
'Un interno brutalista in cemento a vista, arredato come una camera lasciata da poco. Altri visitatori lo attraversano. Entra, cammina, poi resta immobile. Chi sceglie di osservare da fuori non può più entrare.':'A brutalist interior in exposed concrete, furnished like a bedroom only recently left. Other visitors are passing through it. Go in, walk around, then stand still. Those who choose to watch from outside can no longer go in.',
'Carico la stanza…':'Loading the room…','Preparo le luci…':'Setting up the lights…','Non riesco a caricare la stanza':'The room could not be loaded',
'Entra':'Go in','Resta a guardare':'Stay and watch','Segui la visita':'Follow the visit','Parti dagli schizzi':'Start from the sketches',
'Meglio con le cuffie e lo schermo luminoso. È un bozzetto: i visitatori sono simulati e i tempi sono più corti di quelli veri. La luce passa dal bianco a un rosso forte, senza mai lampeggiare.':'Best with headphones and a bright screen. This is a mock-up: the visitors are simulated and the timings are shorter than the real ones. The light goes from white to a strong red, and never flashes.',
'Bozzetto interattivo del progetto di ricerca di Gianluca Caputo, 2026 ·':'Interactive mock-up of Gianluca Caputo’s research project, 2026 ·','Crediti':'Credits',
'Indicazioni':'Labels','Disegno':'Drawing','Schizzi':'Sketches','Fai entrare qualcuno':'Let someone in','Pianta':'Floor plan','Suono':'Sound','Ricomincia':'Start again',
'Accendi la stanza':'Light up the room','Torna al disegno':'Back to the drawing','Entra nella stanza':'Go into the room','Torna all’inizio':'Back to the start',
'Accumulo':'Accumulation','Conta il movimento di tutti, e basta un distratto.':'Everyone’s movement counts, and one distracted person is enough.',
'Obbedienza':'Obedience','Conta soltanto chi è fermo da più tempo: il rosso dura finché non si muove.':'Only whoever has been still the longest counts: the red lasts until they move.',
'Mediazione':'Mediation','La parete cerca uno stato intermedio, che non è la richiesta di nessuno.':'The wall looks for a middle state, which is what nobody asked for.',
'Crisi':'Crisis','Fari e parete si alternano lentamente, senza seguire più nessuno.':'Spotlights and wall slowly alternate, no longer following anyone.',
'Entrate. È una stanza qualunque.':'You come in. It is an ordinary room.','Vi fermate, tutti.':'You stop, all of you.','Nessuno sapeva che quella parete facesse luce.':'No one knew that wall could give off light.',
'Nel rosso ci si muove, ma con cautela.':'In the red you can move, but with care.','Entra qualcuno che non sa, e lo perdete tutti.':'Someone comes in who does not know, and you all lose it.','Bisogna dirgli di stare fermo.':'Someone has to tell them to stand still.',
'Era un cappotto. Saperlo non basta.':'It was a coat. Knowing that is not enough.','Uscite, e non sapete se sono rimaste lì.':'You leave, not knowing whether they are still in there.','Dietro lo specchio, qualcuno vi guardava.':'Behind the mirror, someone was watching you.',
'Da qui vi guardavano.':'This is where they were watching you from.','Chi sceglie di guardare non può più entrare.':'Those who choose to watch can no longer go in.',
'Stanza vuota':'Empty room','Parete al massimo':'Wall at full strength','Quiete: la parete sale':'Stillness: the wall is rising','Quiete rilevata':'Stillness detected','Movimento: fari accesi':'Movement: spotlights on',
'Trascina per guardare. Da qui i sensori non ti vedono.':'Drag to look around. The sensors cannot see you from here.',
'Pollice a sinistra per camminare, a destra per guardare. Poi prova a stare fermo.':'Left thumb to walk, right thumb to look around. Then try standing still.',
'W A S D per camminare, trascina per guardare, Maiusc per muoverti con cautela. Poi prova a stare fermo.':'W A S D to walk, drag to look around, Shift to move with care. Then try standing still.',
'Sedia':'Chair','Appendiabiti':'Coat stand','Tavolo':'Table','Letto':'Bed','Parete luminosa':'Luminous wall','Entrata':'Entrance','Uscita':'Exit','Luci bianche':'White lights','Percorso ad S':'S-shaped path','Ipotetico spettatore':'Hypothetical viewer','Ombre':'Shadows','Pavimento':'Floor','Specchio spia':'Two-way mirror',
'leggi l’appunto':'read the note','Chiudi l’appunto':'Close the note','Ritaglio dello schizzo':'Detail of the sketch','La stanza in tre dimensioni':'The room in three dimensions','Regola della stanza':'Rule of the room','Fogli del quaderno':'Notebook pages',
'Parete-muro LED. Forte luce rossa, prodotta quando non viene rilevato movimento. Illuminazione esponenziale (ma repentina). Lo spettatore non sa che quel muro produce luce.':'LED wall. Strong red light, produced when no movement is detected. Exponential (but sudden) lighting. The viewer does not know that the wall gives off light.',
'Agli angoli opposti, forti luci bianche con luce verso il basso. Si attivano quando la luce/parete non è attiva.':'In the opposite corners, strong white lights pointing down. They come on when the light/wall is off.',
'Parete fatta in specchio spia. Lo spettatore (chi entra) vede uno specchio. Da fuori, chi assiste vede cosa succede. Ci sono quindi due tipi di spettatori: chi entra e chi resta a guardare.':'Wall made of two-way mirror. The viewer who goes in sees a mirror. From outside, those watching see what happens. So there are two kinds of viewers: those who go in and those who stay and watch.',
'Chi ha scelto di rimanere fuori non può entrare in seguito.':'Those who have chosen to stay outside cannot go in later.','Chi è entrato ed uscito può successivamente fare parte del pubblico.':'Those who have gone in and come out can then join the audience.',
'Ci si può muovere nella stanza, ma con cautela. Questo spinge lo spettatore a comunicare con sconosciuti.':'You can move around the room, but with care. This pushes the viewer to communicate with strangers.',
'Una volta che non viene rilevato il movimento la parete si illumina. In questo modo parte il potenziale pareidolico degli oggetti.':'Once no movement is detected, the wall lights up. This sets off the pareidolic potential of the objects.',
'Percorso ad S, dall’entrata all’uscita, fra gli oggetti.':'S-shaped path from entrance to exit, among the objects.',
'Il letto sfatto viene da «My Bed» di Tracey Emin (1998), dove chi manca si vede lo stesso.':'The unmade bed comes from Tracey Emin’s “My Bed” (1998), where whoever is missing can still be seen.',
'Un tavolo, di sbieco: il percorso gli gira attorno.':'A table, set at an angle: the path bends around it.','Vestiti su una sedia. Nel rosso, qualcuno di spalle.':'Clothes on a chair. In the red, someone seen from behind.','Un cappotto su un appendiabiti. Nel rosso, qualcuno in piedi.':'A coat on a coat stand. In the red, someone standing.','Le pareti aperte attorno al pavimento, come una scatola.':'The walls opened out around the floor, like a box.',
'Foglio':'Page','di':'of','La stanza e le luci':'The room and the lights','Le ombre':'The shadows','Il percorso':'The path','Le pareti e lo specchio':'The walls and the mirror'};
const IT=Object.fromEntries(Object.entries(EN).map(([a,b])=>[b,a]));
function scelta(){const q=(location.search.match(/[?&](?:lang|lingua)=(it|en)\b/i)||[])[1];if(q)return q.toLowerCase();try{const s=localStorage.getItem(CHIAVE);if(s==='it'||s==='en')return s}catch(e){}return /^it\b/i.test((navigator.languages&&navigator.languages[0])||navigator.language||'it')?'it':'en'}
let L=scelta();
export const lingua=()=>L;
export const T=s=>L==='en'?(EN[s]??s):s;
const volta=s=>{const it=IT[s]??s;return T(it)};
export function applica(){
  document.documentElement.lang=L;document.title=volta(document.title);
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  for(let n;n=w.nextNode();){const s=n.nodeValue.trim();if(!s)continue;const t=volta(s);if(t!==s)n.nodeValue=n.nodeValue.replace(s,()=>t)}
  for(const e of document.querySelectorAll('[aria-label]')){const s=e.getAttribute('aria-label'),t=volta(s);if(t!==s)e.setAttribute('aria-label',t)}
  for(const b of document.querySelectorAll('[data-lingua]'))b.setAttribute('aria-pressed',b.dataset.lingua===L);
  for(const e of document.querySelectorAll('a[href*="crediti.html"]'))e.setAttribute('href',e.getAttribute('href').replace(/crediti\.html.*$/,'crediti.html?lang='+L));
  document.dispatchEvent(new Event('lingua'))}
for(const b of document.querySelectorAll('[data-lingua]'))b.onclick=()=>{L=b.dataset.lingua;try{localStorage.setItem(CHIAVE,L)}catch(e){}applica()};
applica();
