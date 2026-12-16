// Libreria, evidenziati, impostazioni e navigazione.
import { db, impostazioni, salvaImpostazioni, dizionario, salvaDizionario, tempoOggi, chiediPersistenza } from './db.js';
import { h, icona, bottoneIcona, foglio, avviso, conferma, copertinaFinta, minuti } from './ui.js';
import { importa, FORMATI, esportaEpub, esportaTxt, stampaPdf, originale, consegna } from './libri.js';
import { voci, prova, etichettaQualita, disponibile } from './voce.js';

const radice = document.getElementById('app');
let urlCopertine = [];
let lettoreAperto = null;

// ---------------------------------------------------------------- navigazione
async function instrada() {
  // Cambiando pagina si chiudono i fogli rimasti aperti.
  document.querySelectorAll('.foglio, .foglio-sfondo').forEach(e => e.remove());
  const [, sezione, arg] = (location.hash || '#/').split('/');
  // Uscendo dal lettore in qualunque modo (anche col gesto indietro) si salva la posizione.
  if (lettoreAperto) { lettoreAperto.chiudi(false); lettoreAperto = null; }
  // Ultima pagina aperta: alla prossima apertura dell'app si torna lì.
  // Se si esce da un libro lasciando la voce accesa, l'ultima pagina resta il libro.
  try {
    const { stato } = await import('./ascolto.js');
    if (sezione === 'libro' || !stato()) localStorage.setItem('leggio-ultima', location.hash || '#/');
  } catch { /* niente */ }
  if (sezione === 'libro' && arg) {
    const { apriLettore } = await import('./lettore.js');
    lettoreAperto = await apriLettore(radice, arg, () => { location.hash = '#/'; });
    return;
  }
  document.body.classList.remove('in-lettura');
  if (sezione === 'evidenziati') return vistaEvidenziati();
  if (sezione === 'impostazioni') return vistaImpostazioni();
  if (sezione === 'chiedi') return (await import('./chiedi.js')).vistaChiedi(radice, schede, arg ? decodeURIComponent(arg) : '');
  if (sezione === 'mappa') return (await import('./grafo.js')).vistaMappa(radice, schede);
  if (sezione === 'cartella' && arg) return vistaLibreria(decodeURIComponent(arg));
  return vistaLibreria();
}
window.addEventListener('hashchange', () => instrada().catch(mostraErrore));

function mostraErrore(e) {
  console.error(e);
  radice.replaceChildren(h('main', { class: 'vista' }, h('section', { class: 'benvenuto' },
    h('h2', {}, "Qualcosa non va con l'archivio"),
    h('p', {}, String(e && e.message || e)),
    h('p', {}, 'Di solito succede quando il browser ha cancellato una parte dei dati. Ripara toglie solo quello che non si legge più.'),
    h('button', { class: 'btn primario', onclick: async () => {
      try { const n = await db.ripara(); avviso(`Archivio riparato, ${n} elementi tolti`); setTimeout(() => location.reload(), 1200); }
      catch (err) { avviso(err.message || 'Riparazione non riuscita', { durata: 6000 }); }
    } }, "Ripara l'archivio"),
    h('button', { class: 'btn', onclick: () => location.reload() }, 'Ricarica'),
    h('button', { class: 'btn pericolo', onclick: async () => {
      if (!(await conferma('Ricominciare da zero?', 'Libri, note e voci su questo telefono vengono cancellati. Se hai una copia completa la puoi ripristinare dopo.', 'Cancella tutto'))) return;
      indexedDB.deleteDatabase('leggio');
      setTimeout(() => location.reload(), 800);
    } }, 'Ricomincia da zero'))));
}

export const installata = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

function schede(attiva) {
  const v = (k, ic, t) => h('a', { href: `#/${k}`, class: attiva === k ? 'attiva' : '' }, icona(ic), h('span', {}, t));
  return h('nav', { class: 'schede' }, v('', 'libri', 'Libreria'), v('evidenziati', 'evidenzia', 'Evidenziati'), v('mappa', 'mappa', 'Mappa'), v('impostazioni', 'ingranaggio', 'Impostazioni'));
}

function copertina(libro, cls = '') {
  if (libro.copertina) {
    const u = URL.createObjectURL(libro.copertina); urlCopertine.push(u);
    return h('img', { class: `cop ${cls}`, src: u, alt: '', loading: 'lazy' });
  }
  return h('div', { class: `cop ${cls}` }, copertinaFinta(libro.titolo, libro.autore));
}

// ---------------------------------------------------------------- libreria
let filtro = 'tutti', ordine = 'recenti', ricerca = '', ordineCartella = 'titolo', cartellaPrima = '';
const perTitolo = (a, b) => a.titolo.localeCompare(b.titolo, 'it', { numeric: true });

// Senza cartella: la libreria con le cartelle in cima e i libri sciolti.
// Con una cartella: i suoi libri divisi per argomento.
async function vistaLibreria(cartella = '') {
  urlCopertine.forEach(u => URL.revokeObjectURL(u)); urlCopertine = [];
  const libri = await db.tutti('libri');
  const { sistemaNoti, nomiCartelle } = await import('./collocazioni.js');
  await sistemaNoti(libri);
  if (cartella !== cartellaPrima) { cartellaPrima = cartella; ricerca = ''; }
  const delPosto = cartella ? libri.filter(l => l.cartella === cartella) : libri.filter(l => !l.cartella);
  const imp = await impostazioni();
  const secOggi = await tempoOggi();

  const input = h('input', { type: 'file', accept: FORMATI, multiple: true, hidden: true, onchange: e => importaFile([...e.target.files], cartella) });
  const inLettura = libri.filter(l => l.aperto).sort((a, b) => b.aperto - a.aperto)[0];

  const minOggi = Math.floor(secOggi / 60);
  const pct = Math.min(1, minOggi / (imp.obiettivo || 20));
  const anello = h('button', { class: 'anello', title: `Obiettivo ${imp.obiettivo} minuti: tocca per le statistiche`, style: { '--p': pct }, onclick: async () => (await import('./extra.js')).apriStatistiche() },
    h('span', {}, `${minOggi}`), h('small', {}, 'min'));

  const testa = cartella
    ? h('header', { class: 'lib-testa' },
      h('div', {},
        h('a', { class: 'torna', href: '#/' }, icona('indietro', 16), 'Libreria'),
        h('h1', {}, cartella),
        h('div', { class: 'cartella-conto' }, contaLibri(delPosto)),
        delPosto.length ? h('button', { class: 'btn audio-cartella', onclick: () => audioCartella(cartella, delPosto) }, icona('cuffie', 18), 'Audio di tutta la cartella') : null))
    : h('header', { class: 'lib-testa' },
      h('div', {},
        h('div', { class: 'marchio' }, h('span', { class: 'marchio-segno' }), 'Leggio'),
        h('h1', {}, 'Libreria')),
      anello);

  // Le cartelle stanno in cima alla libreria, ciascuna con quanti libri ha e quanti sono finiti.
  const cartelle = !cartella && nomiCartelle(libri).length ? h('section', { class: 'cartelle' },
    nomiCartelle(libri).map(n => {
      const dentro = libri.filter(l => l.cartella === n);
      return h('a', { class: 'cartella-riga', href: `#/cartella/${encodeURIComponent(n)}` },
        h('span', { class: 'cartella-segno' }, icona('cartella', 22)),
        h('span', { class: 'cartella-testi' }, h('strong', {}, n), h('small', {}, contaLibri(dentro))),
        icona('avanti', 18));
    })) : null;

  const griglia = h('div', { class: 'elenco-libri' });
  const ordineQui = () => cartella ? ordineCartella : ordine;
  const disegnaGriglia = () => {
    // Cercando dalla libreria si trovano anche i libri dentro le cartelle.
    let el = (ricerca && !cartella ? libri : delPosto).filter(l => filtro === 'tutti' || l.stato === filtro);
    if (ricerca) { const q = ricerca.toLowerCase(); el = el.filter(l => `${l.titolo} ${l.autore} ${l.argomento || ''}`.toLowerCase().includes(q)); }
    const o = ordineQui();
    el.sort(o === 'titolo' ? perTitolo
      : o === 'autore' ? (a, b) => (a.autore || '~').localeCompare(b.autore || '~')
        : (a, b) => (b.aperto || b.aggiunto) - (a.aperto || a.aggiunto));
    if (!el.length) {
      griglia.replaceChildren(libri.length && (delPosto.length || ricerca) ? h('p', { class: 'vuoto' }, 'Nessun libro con questi filtri.') : '');
      return;
    }
    if (!cartella) { griglia.replaceChildren(h('div', { class: 'griglia' }, el.map(cartaLibro))); return; }
    // Argomenti nell'ordine del primo libro per titolo, così i paper numerati seguono il percorso di studio.
    const gruppi = new Map();
    for (const l of [...el].sort(perTitolo)) { const a = l.argomento || 'Senza argomento'; if (!gruppi.has(a)) gruppi.set(a, []); }
    for (const l of el) gruppi.get(l.argomento || 'Senza argomento').push(l);
    griglia.replaceChildren(...[...gruppi].map(([a, ll]) => h('section', { class: 'argomento' },
      h('h2', { class: 'argomento-titolo' }, a, h('small', {}, `${ll.length}`)),
      h('div', { class: 'griglia' }, ll.map(cartaLibro)))));
  };
  const cartaLibro = l => h('div', { class: 'libro' },
      h('a', { href: `#/libro/${l.id}`, class: 'libro-cop' }, copertina(l),
        l.stato === 'finito' ? h('span', { class: 'libro-finito' }, icona('spunta', 14)) : null,
        l.progresso > 0 && l.stato !== 'finito' ? h('span', { class: 'libro-prog', style: { '--p': l.progresso } }) : null),
      h('div', { class: 'libro-riga' },
        h('div', { class: 'libro-testi' },
          h('div', { class: 'libro-titolo' }, l.titolo),
          h('div', { class: 'libro-autore' }, l.autore || formatoBreve(l))),
        bottoneIcona('altro', 'Opzioni', () => schedaLibro(l), 'piccola')));

  const filtri = h('div', { class: 'filtri' });
  const disegnaFiltri = () => filtri.replaceChildren(
    ...[['tutti', 'Tutti'], ['in-lettura', 'In lettura'], ['da-leggere', 'Da leggere'], ['finito', 'Finiti']].map(([k, t]) =>
      h('button', { class: `pill ${filtro === k ? 'attivo' : ''}`, onclick: () => { filtro = k; disegnaFiltri(); disegnaGriglia(); } }, t)));
  const selOrdine = h('select', { class: 'ordine', 'aria-label': 'Ordina', onchange: e => { if (cartella) ordineCartella = e.target.value; else ordine = e.target.value; disegnaGriglia(); } },
    ...[['recenti', 'Recenti'], ['titolo', 'Titolo'], ['autore', 'Autore']].map(([k, t]) => h('option', { value: k, selected: ordineQui() === k }, t)));
  disegnaFiltri();

  const cercaCampo = h('input', { class: 'campo cerca-lib', type: 'search', placeholder: cartella ? 'Cerca in questa cartella' : 'Cerca titolo o autore', value: ricerca, oninput: e => { ricerca = e.target.value; disegnaGriglia(); } });

  const continua = inLettura && !cartella ? h('section', { class: 'continua' },
    h('a', { href: `#/libro/${inLettura.id}`, class: 'continua-cop' }, copertina(inLettura)),
    h('div', { class: 'continua-testi' },
      h('div', { class: 'occhio' }, 'Continua'),
      h('div', { class: 'continua-titolo' }, inLettura.titolo),
      h('div', { class: 'continua-cap' }, inLettura.capitoli[inLettura.posizione?.cap || 0]?.titolo || ''),
      h('div', { class: 'continua-prog' }, h('div', { style: { width: `${(inLettura.progresso * 100).toFixed(1)}%` } })),
      h('div', { class: 'continua-meta' }, `${Math.round(inLettura.progresso * 100)}% · circa ${minuti((1 - inLettura.progresso) * inLettura.paroleTotali / 230 * 60)} alla fine`),
      h('div', { class: 'continua-bottoni' },
        h('a', { class: 'btn primario', href: `#/libro/${inLettura.id}` }, 'Leggi'),
        h('a', { class: 'btn', href: `#/libro/${inLettura.id}`, onclick: () => { sessionStorage.setItem('leggio-ascolta', '1'); try { speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); } catch { /* sblocca la voce su iOS */ } } }, icona('cuffie', 18), 'Ascolta')))) : null;

  const vuota = !libri.length ? h('section', { class: 'benvenuto' },
    h('div', { class: 'benvenuto-segno' }, icona('libri', 40)),
    h('h2', {}, 'La tua libreria è vuota'),
    h('p', {}, 'Importa EPUB, PDF, TXT, Markdown, HTML o FB2 dall\'app File. I libri restano su questo telefono.'),
    h('button', { class: 'btn primario', onclick: () => input.click() }, icona('piu', 18), 'Importa un libro')) : null;

  const avvisoBrowser = avvisoNavigatore();
  const nRotti = db.numeroRotti();
  const avvisoRotti = nRotti ? h('div', { class: 'avviso-browser' },
    h('strong', {}, `${nRotti} elementi dell'archivio non si leggono più.`),
    h('p', {}, 'Il browser ha cancellato una parte dei dati. Toglili per rimettere in ordine la libreria.'),
    h('button', { class: 'btn', onclick: async () => { const n = await db.ripara(); avviso(`${n} elementi tolti`); instrada(); } }, 'Togli gli elementi rovinati')) : null;

  const fab = h('button', { class: 'fab', 'aria-label': 'Importa libri', onclick: () => input.click() }, icona('piu', 26));

  radice.replaceChildren(h('main', { class: 'vista libreria' }, testa, avvisoBrowser, avvisoRotti, continua, vuota,
    libri.length > 1 && !cartella ? h('a', { class: 'chiedi-ingresso', href: '#/chiedi' }, icona('cerca', 20), h('span', {}, 'Chiedi ai tuoi libri'), h('small', {}, 'cerca per significato')) : null,
    cartelle,
    libri.length ? h('div', { class: 'strumenti' }, h('div', { class: 'cerca-riga' }, cercaCampo, selOrdine), filtri) : null,
    libri.length ? griglia : null, input), libri.length ? fab : null, schede(''));
  disegnaGriglia();
  // La mappa della conoscenza si aggiorna da sola quando servono libri nuovi.
  if (libri.length) import('./mappa.js').then(m => m.aggiornaMappa()).catch(e => console.warn('mappa', e));
}

// Su iPhone l'unico posto dove l'archivio resta è l'app aggiunta alla Home da Safari.
function avvisoNavigatore() {
  const ua = navigator.userAgent;
  if (!/iPhone|iPad|iPod/.test(ua) || installata()) return null;
  const altro = /DuckDuckGo|Ddg/i.test(ua) ? 'DuckDuckGo' : /CriOS/.test(ua) ? 'Chrome' : /FxiOS/.test(ua) ? 'Firefox' : /EdgiOS/.test(ua) ? 'Edge' : /OPiOS|OPT\//.test(ua) ? 'Opera' : '';
  return h('div', { class: 'avviso-browser' },
    altro ? h('strong', {}, `Stai usando ${altro}: qui libri, voci e codice di GitHub possono sparire.`) : h('strong', {}, 'Stai usando Leggio dentro Safari.'),
    h('p', {}, altro
      ? `${altro} cancella i dati dei siti, per esempio col tasto per pulire. Apri framik02.github.io/leggio in Safari, tocca Condividi › Aggiungi alla schermata Home e usa sempre l'icona: è l'unico posto dove l'archivio resta.`
      : "Safari e l'icona sulla schermata Home tengono due librerie separate. Aggiungi Leggio alla Home (Condividi › Aggiungi alla schermata Home) e usa sempre l'icona."));
}

function codaEtichetta(id) {
  try { return (JSON.parse(localStorage.getItem('leggio-coda') || '[]')).includes(id) ? 'Togli dalla coda' : 'Metti in coda'; } catch { return 'Metti in coda'; }
}

// Tutti i libri della cartella in coda per l'audio, nell'ordine dei titoli, con la stessa voce.
// La coda prepara un libro alla volta quando l'app è aperta; un lavoro fermo (per esempio la
// quota Google finita) la blocca finché non lo si riprende.
async function audioCartella(cartella, libriCartella) {
  const { catalogo, nomeVoce, configurato } = await import('./audio.js');
  const { aggiungiCoda } = await import('./ascolto.js');
  if (!(await configurato())) { avviso('Collega prima GitHub da Impostazioni › Audio.', { durata: 6000 }); return; }
  const voci = (await catalogo()).filter(v => v.motore === 'google' || v.motore === 'supertonic');
  const ordinati = [...libriCartella].sort(perTitolo);
  const pronti = new Map();
  for (const l of ordinati) pronti.set(l.id, new Set((await db.audioLibro(l.id)).map(a => a.n)).size >= l.capitoli.length);
  const daFare = ordinati.filter(l => !pronti.get(l.id));
  let scelta = ordinati.find(l => /^(google|supertonic):/.test(l.voceAudio || ''))?.voceAudio || voci[0]?.id;
  const sel = h('select', { class: 'campo', onchange: e => { scelta = e.target.value; } },
    h('optgroup', { label: 'Google, la più naturale' }, voci.filter(v => v.motore === 'google').map(v => h('option', { value: v.id, selected: v.id === scelta }, `${nomeVoce(v.id)} · ${v.genere === 'm' ? 'maschile' : 'femminile'}`))),
    h('optgroup', { label: 'Supertonic, senza limiti' }, voci.filter(v => v.motore === 'supertonic').map(v => h('option', { value: v.id, selected: v.id === scelta }, `${nomeVoce(v.id)} · ${v.genere === 'm' ? 'maschile' : 'femminile'}`))));
  const f = foglio(`Audio di ${cartella}`, h('div', { class: 'modulo' },
    h('p', { class: 'nota' }, daFare.length
      ? `${daFare.length} ${daFare.length === 1 ? 'libro' : 'libri'} senza audio completo, dal primo «${daFare[0].titolo}». Si preparano uno alla volta, in quest'ordine, mentre Leggio è aperto. Bibliografie e tabelle si saltano.`
      : 'Tutti i libri della cartella hanno già l\'audio.'),
    h('p', { class: 'nota' }, 'Con Google si va avanti finché c\'è quota gratuita nel mese, poi la coda si ferma e si riprende dal 1° del mese dopo. Supertonic non ha limiti di caratteri.'),
    sel,
    daFare.length ? h('button', { class: 'btn primario largo', onclick: async () => {
      for (const l of daFare) { l.voceAudio = scelta; await db.put('libri', l); aggiungiCoda(l.id); }
      f.chiudi();
      avviso(`In coda ${daFare.length} libri: il primo parte entro un minuto`);
    } }, icona('cuffie', 18), `Metti in coda ${daFare.length} ${daFare.length === 1 ? 'libro' : 'libri'}`) : null));
}

function contaLibri(ll) {
  const finiti = ll.filter(l => l.stato === 'finito').length;
  return `${ll.length} ${ll.length === 1 ? 'libro' : 'libri'}${finiti ? ` · ${finiti} ${finiti === 1 ? 'finito' : 'finiti'}` : ''}`;
}

function formatoBreve(l) { return (l.formato || '').toUpperCase(); }

async function importaFile(files, cartella = '') {
  for (const f of files) {
    const av = avviso(`Importo ${f.name}…`, { fisso: true });
    try {
      const l = await importa(f, p => { av.firstChild.textContent = `Importo ${f.name}… ${Math.round(p * 100)}%`; }, cartella);
      av.remove();
      import('./mappa.js').then(m => m.segnaImportazione()).catch(() => {});
      avviso(`Aggiunto: ${l.titolo}`, { azione: { testo: 'Apri', fn: () => { location.hash = `#/libro/${l.id}`; } } });
    } catch (e) {
      av.remove();
      console.error(e);
      avviso(e.message || 'Import non riuscito', { durata: 6000 });
    }
  }
  if (!location.hash.startsWith('#/libro')) instrada();
}

async function schedaLibro(l) {
  const lingue = { it: 'Italiano', en: 'Inglese' };
  const tit = h('input', { class: 'campo', value: l.titolo });
  const aut = h('input', { class: 'campo', value: l.autore || '', placeholder: 'Autore' });
  // Cartella e argomento, con i nomi già usati da scegliere.
  const { nomiCartelle, nomiArgomenti } = await import('./collocazioni.js');
  const tutti = await db.tutti('libri');
  const car = h('input', { class: 'campo', value: l.cartella || '', placeholder: 'Cartella, per esempio Studio', list: 'elenco-cartelle', autocapitalize: 'sentences' });
  const arg = h('input', { class: 'campo', value: l.argomento || '', placeholder: 'Argomento dentro la cartella', list: 'elenco-argomenti', autocapitalize: 'sentences' });
  const elencoArg = h('datalist', { id: 'elenco-argomenti' });
  const aggiornaArg = () => elencoArg.replaceChildren(...nomiArgomenti(tutti, car.value.trim()).map(n => h('option', { value: n })));
  car.addEventListener('input', aggiornaArg); aggiornaArg();
  const salvaMeta = async () => {
    l.titolo = tit.value.trim() || l.titolo; l.autore = aut.value.trim();
    l.cartella = car.value.trim(); l.argomento = l.cartella ? arg.value.trim() : '';
    await db.put('libri', l);
  };
  const lavora = async (fn, msg) => {
    const av = avviso(msg, { fisso: true });
    try { const f = await fn(); av.remove(); if (f) await consegna(f); } catch (e) { av.remove(); avviso(e.message || 'Non riuscito'); }
  };
  const f = foglio(null, h('div', { class: 'scheda-libro' },
    h('div', { class: 'sl-testa' }, copertina(l, 'piccola'),
      h('div', {}, h('div', { class: 'sl-titolo' }, l.titolo), h('div', { class: 'sl-meta' },
        `${formatoBreve(l)} · ${l.capitoli.length} capitoli · ${Math.round(l.paroleTotali / 1000)}k parole · ${minuti(l.paroleTotali / 230 * 60)} di lettura`))),
    h('div', { class: 'modulo' }, tit, aut,
      h('div', { class: 'sl-posto' }, h('span', { class: 'sl-etichetta' }, icona('cartella', 16), 'Cartella e argomento'), car, arg,
        h('datalist', { id: 'elenco-cartelle' }, nomiCartelle(tutti).map(n => h('option', { value: n }))), elencoArg),
      h('div', { class: 'segmenti' }, Object.entries(lingue).map(([k, v]) =>
        h('button', { class: l.lingua === k ? 'attivo' : '', onclick: async e => { l.lingua = k; await db.put('libri', l); e.target.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('attivo', b === e.target)); } }, v))),
      h('div', { class: 'segmenti' }, [['da-leggere', 'Da leggere'], ['in-lettura', 'In lettura'], ['finito', 'Finito']].map(([k, v]) =>
        h('button', { class: l.stato === k ? 'attivo' : '', onclick: async e => { l.stato = k; if (k === 'finito') l.finito = Date.now(); await db.put('libri', l); e.target.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('attivo', b === e.target)); } }, v)))),
    h('h3', { class: 'sl-sezione' }, 'Evidenziati e note'),
    h('div', { class: 'riga-bottoni' },
      h('button', { class: 'btn', onclick: () => lavora(async () => (await import('./extra.js')).esportaEvidenziatiMd(l), 'Preparo le note…') }, 'Markdown'),
      h('button', { class: 'btn', onclick: () => lavora(async () => { await (await import('./extra.js')).stampaEvidenziati(l); return null; }, 'Impagino le note…') }, 'PDF')),
    h('h3', { class: 'sl-sezione' }, 'Ascolto e copertina'),
    h('div', { class: 'riga-bottoni' },
      h('button', { class: 'btn', onclick: async e => {
        const { inCoda, aggiungiCoda, togliCoda } = await import('./ascolto.js');
        if (inCoda(l.id)) { togliCoda(l.id); e.target.textContent = 'Metti in coda'; avviso('Tolto dalla coda'); }
        else { aggiungiCoda(l.id); e.target.textContent = 'Togli dalla coda'; avviso('In coda: parte quando finisce il libro che stai ascoltando'); }
      } }, codaEtichetta(l.id)),
      h('button', { class: 'btn', onclick: async () => { f.chiudi(); (await import('./extra.js')).cercaCopertina(l, () => instrada()); } }, 'Cerca copertina')),
    h('h3', { class: 'sl-sezione' }, 'Converti ed esporta'),
    h('div', { class: 'sl-esporta' },
      h('button', { class: 'btn', onclick: () => lavora(() => esportaEpub(l), 'Preparo l\'EPUB…') }, 'EPUB'),
      h('button', { class: 'btn', onclick: () => lavora(() => stampaPdf(l), 'Impagino il PDF…') }, 'PDF'),
      h('button', { class: 'btn', onclick: () => lavora(() => esportaTxt(l), 'Preparo il testo…') }, 'TXT'),
      h('button', { class: 'btn', onclick: () => lavora(() => originale(l), 'Recupero il file…') }, 'Originale')),
    h('p', { class: 'nota' }, 'Il PDF si apre nella stampa: scegli Condividi › Salva su File.'),
    h('button', { class: 'btn pericolo largo', onclick: async () => {
      if (await conferma('Eliminare il libro?', `«${l.titolo}» sparisce da questo telefono con evidenziati e note.`, 'Elimina')) {
        await db.eliminaLibro(l.id); f.chiudi(); avviso('Libro eliminato'); instrada();
      }
    } }, icona('cestino', 18), 'Elimina')),
  { allaChiusura: async () => { await salvaMeta(); if (!location.hash.startsWith('#/libro')) instrada(); } });
}

// ---------------------------------------------------------------- evidenziati
async function vistaEvidenziati() {
  const tutti = (await db.tutti('evidenziati')).filter(e => e.tipo !== 'segno');
  const libri = Object.fromEntries((await db.tutti('libri')).map(l => [l.id, l]));
  const perLibro = {};
  for (const e of tutti) if (libri[e.libro]) (perLibro[e.libro] ||= []).push(e);
  const blocchi = Object.entries(perLibro).sort((a, b) => Math.max(...b[1].map(e => e.data)) - Math.max(...a[1].map(e => e.data)));
  const esporta = async () => {
    const md = blocchi.map(([id, ev]) => `# ${libri[id].titolo}${libri[id].autore ? `\n${libri[id].autore}` : ''}\n\n` +
      ev.sort((a, b) => a.cap - b.cap || a.frase - b.frase).map(e => `> ${e.testo}${e.nota ? `\n\n${e.nota}` : ''}\n\n${e.capTitolo || ''}`).join('\n\n---\n\n')).join('\n\n\n');
    await consegna(new File([md], 'evidenziati-leggio.md', { type: 'text/markdown' }));
  };
  radice.replaceChildren(h('main', { class: 'vista' },
    h('header', { class: 'lib-testa' }, h('div', {}, h('div', { class: 'marchio' }, h('span', { class: 'marchio-segno' }), 'Leggio'), h('h1', {}, 'Evidenziati')),
      tutti.length ? h('button', { class: 'btn', onclick: esporta }, icona('condividi', 18), 'Esporta') : null),
    h('button', { class: 'btn largo echi-salvati-ingresso', onclick: async () => (await import('./echi.js')).mostraSalvati() }, icona('mappa', 18), 'Confronti salvati'),
    blocchi.length ? blocchi.map(([id, ev]) => h('section', { class: 'ev-libro' },
      h('h2', {}, libri[id].titolo, h('small', {}, ` ${ev.length}`)),
      ev.sort((a, b) => a.cap - b.cap || a.frase - b.frase).map(e => h('a', { class: `ev-voce c-${e.colore}`, href: `#/libro/${id}`, onclick: async () => { const l = libri[id]; l.posizione = { cap: e.cap, frase: e.frase }; await db.put('libri', l); } },
        h('span', { class: 'ev-testo' }, e.testo), e.nota ? h('span', { class: 'ev-nota-testo' }, e.nota) : null, h('span', { class: 'ev-cap' }, e.capTitolo || '')))))
      : h('p', { class: 'vuoto' }, 'Durante la lettura tieni premuto su una frase per evidenziarla. Qui trovi tutto, libro per libro.')),
  schede('evidenziati'));
}

// ---------------------------------------------------------------- impostazioni
async function sezioneAudio() {
  const imp = await impostazioni();
  const collegato = !!imp.githubToken;
  const lavori = (await db.tutti('lavori')).filter(l => !l.chiuso);
  const audio = await db.tutti('audio');
  const mb = audio.reduce((s, a) => s + (a.blob?.size || 0), 0) / 1048576;
  const { configuraGithub } = await import('./vocipanel.js');
  return h('section', { class: 'imp-sez' }, h('h2', {}, 'Audio generato'),
    h('p', { class: 'nota' }, 'Voci naturali e voce clonata, create gratis su GitHub o su Kaggle e scaricate sul telefono. Si ascoltano anche a schermo spento.'),
    h('p', { class: 'nota' }, collegato ? `Collegato a ${imp.githubRepo || 'framik02/leggio-audio'}.` : 'Non ancora collegato.',
      ` ${audio.length} capitoli scaricati, ${mb.toFixed(0)} MB.`, lavori.length ? ` ${lavori.length} lavori in corso.` : ''),
    h('button', { class: `btn largo ${collegato ? '' : 'primario'}`, onclick: () => configuraGithub(() => vistaImpostazioni()) }, collegato ? 'Cambia codice di accesso' : 'Collega GitHub'));
}

async function sezioneCopia() {
  const { dimensioni, creaCopia, ripristina } = await import('./copia.js');
  const imp = await impostazioni();
  const d = await dimensioni();
  const mb = b => `${Math.max(1, Math.round(b / 1048576))} MB`;
  let conAudio = false;
  const quando = imp.ultimaCopia ? `Ultima copia: ${new Date(imp.ultimaCopia).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'Non hai ancora fatto una copia.';
  const input = h('input', { type: 'file', accept: '.zip,application/zip', hidden: true, onchange: async e => {
    const f = e.target.files[0];
    if (!f) return;
    if (!(await conferma('Ripristinare la copia?', 'Libri, note, voci e impostazioni della copia tornano sul telefono. Quello che hai già e non è nella copia resta.', 'Ripristina', false))) return;
    const av = avviso('Ripristino…', { fisso: true });
    try {
      const r = await ripristina(f, p => { av.firstChild.textContent = `Ripristino… ${Math.round(p * 100)}%`; });
      av.remove();
      avviso(`Ripristinati ${r.libri} libri`);
      setTimeout(() => location.reload(), 1200);
    } catch (err) { av.remove(); avviso(err.message || 'Ripristino non riuscito', { durata: 6000 }); }
  } });
  const salva = h('button', { class: 'btn primario largo', onclick: async () => {
    const av = avviso('Preparo la copia…', { fisso: true });
    try {
      const f = await creaCopia({ conAudio }, p => { av.firstChild.textContent = `Preparo la copia… ${Math.round(p * 100)}%`; });
      av.remove();
      await consegna(f);
    } catch (err) { av.remove(); avviso(err.message || 'Copia non riuscita', { durata: 6000 }); }
  } }, icona('condividi', 18), 'Salva una copia completa');
  return h('div', { class: 'copia' },
    h('p', { class: 'nota' }, `Un file solo con libri, evidenziati, note, segnalibri, confronti salvati, pronunce, voci registrate e impostazioni (${mb(d.libri + d.voci)}). Salvalo con Condividi › Salva su File, meglio su iCloud Drive: così sopravvive anche se cancelli l'app. ${quando}`),
    d.audio ? h('label', { class: 'interruttore' }, h('span', {}, `Includi l'audio creato (${mb(d.audio)})`),
      h('input', { type: 'checkbox', onchange: e => { conAudio = e.target.checked; } })) : null,
    salva,
    h('button', { class: 'btn largo', onclick: () => input.click() }, 'Ripristina da una copia'),
    h('p', { class: 'nota' }, 'Il codice di accesso a GitHub non entra nella copia.'),
    input);
}

async function vistaImpostazioni() {
  const imp = await impostazioni();
  let regole = await dizionario();
  const libri = Object.fromEntries((await db.tutti('libri')).map(l => [l.id, l.titolo]));
  const sezVoci = h('div');
  const disegnaVoci = async () => {
    if (!disponibile()) { sezVoci.replaceChildren(h('p', { class: 'nota' }, 'Sintesi vocale non disponibile.')); return; }
    const righe = [];
    for (const [k, nome, frase] of [['it', 'Italiano', 'Buongiorno, questa è la mia voce.'], ['en', 'Inglese', 'Hello, this is my voice.']]) {
      const elenco = await voci(k);
      const sel = h('select', { class: 'campo', onchange: e => salvaImpostazioni({ [`voce_${k}`]: e.target.value }) },
        elenco.map(v => h('option', { value: v.voiceURI, selected: imp[`voce_${k}`] === v.voiceURI }, `${v.name.replace(/\s*\(.*\)$/, '')}${etichettaQualita(v) ? ' · ' + etichettaQualita(v) : ''}`)));
      righe.push(h('div', { class: 'imp-voce' }, h('span', { class: 'imp-etichetta' }, nome), sel,
        bottoneIcona('orecchio', 'Prova', () => prova(elenco.find(v => v.voiceURI === sel.value) || elenco[0], frase, imp.velocita))));
    }
    sezVoci.replaceChildren(...righe);
  };
  disegnaVoci();

  const sezDiz = h('div', { class: 'diz' });
  const disegnaDiz = () => sezDiz.replaceChildren(regole.length ? h('ul', { class: 'diz-lista' }, regole.map(r => h('li', {},
    h('span', { class: 'diz-da' }, r.da), h('span', { class: 'diz-freccia' }, '→'), h('span', { class: 'diz-a' }, r.a),
    h('span', { class: 'diz-ambito' }, r.libro ? (libri[r.libro] || 'libro eliminato') : `tutti · ${r.lingua}`),
    bottoneIcona('cestino', 'Elimina regola', async () => { regole = regole.filter(x => x !== r); await salvaDizionario(regole); disegnaDiz(); }, 'piccola'))))
    : h('p', { class: 'nota' }, 'Ancora nessuna correzione. Mentre ascolti, tieni premuto su una frase e scegli Correggi pronuncia.'));
  disegnaDiz();

  const toggle = (chiave, testo) => h('label', { class: 'interruttore' }, h('span', {}, testo),
    h('input', { type: 'checkbox', checked: imp[chiave], onchange: e => salvaImpostazioni({ [chiave]: e.target.checked }) }));
  const numero = (chiave, testo, min, max, passo, unita) => {
    const v = h('span', { class: 'imp-num' }, `${imp[chiave]} ${unita}`);
    return h('label', { class: 'asp-cursore' }, h('span', {}, testo, ' ', v),
      h('input', { type: 'range', min, max, step: passo, value: imp[chiave], oninput: e => { v.textContent = `${e.target.value} ${unita}`; }, onchange: e => salvaImpostazioni({ [chiave]: +e.target.value }) }));
  };

  let spazio = '';
  try { const s = await navigator.storage.estimate(); spazio = `${(s.usage / 1048576).toFixed(0)} MB usati su ${(s.quota / 1073741824).toFixed(1)} GB disponibili`; } catch { /* niente */ }
  let persistente = false;
  try { persistente = await navigator.storage.persisted(); } catch { /* niente */ }

  radice.replaceChildren(h('main', { class: 'vista impostazioni' },
    h('header', { class: 'lib-testa' }, h('div', {}, h('div', { class: 'marchio' }, h('span', { class: 'marchio-segno' }), 'Leggio'), h('h1', {}, 'Impostazioni'))),
    h('section', { class: 'imp-sez' }, h('h2', {}, 'Voci'),
      h('p', { class: 'nota' }, 'La voce si sceglie per lingua, e ogni libro può averne una sua dal lettore. Per voci più naturali scarica le versioni premium o avanzate in Impostazioni › Accessibilità › Contenuto letto ad alta voce › Voci.'),
      sezVoci),
    await sezioneAudio(),
    h('section', { class: 'imp-sez' }, h('h2', {}, 'Tono della lettura'),
      toggle('dialoghiVivaci', 'Dialoghi più vivaci'),
      numero('pausaParagrafo', 'Pausa fra paragrafi', 0, 1200, 50, 'ms'),
      numero('pausaScena', 'Pausa ai cambi di scena', 300, 3000, 100, 'ms'),
      toggle('segui', 'Il testo segue la voce'),
      toggle('saltaPause', 'Salta le pause nell’audio creato (ascolto più rapido)')),
    h('section', { class: 'imp-sez' }, h('h2', {}, 'Pronunce imparate'), sezDiz),
    h('section', { class: 'imp-sez' }, h('h2', {}, 'Obiettivo'),
      numero('obiettivo', 'Minuti al giorno', 5, 120, 5, 'min')),
    h('section', { class: 'imp-sez' }, h('h2', {}, 'Dati'),
      h('p', { class: 'nota' }, `L’archivio di lettura resta su questo telefono. Per preparare audio, mappa e collegamenti, i testi vengono inviati al tuo repository privato GitHub e a Kaggle. ${spazio}. ${persistente ? 'Archivio protetto dalla pulizia automatica.' : 'Archivio non ancora protetto dalla pulizia automatica.'}`),
      h('p', { class: 'nota' }, `Libri nell'archivio: ${Object.keys(libri).length}. ${installata() ? 'Stai usando l\'app installata.' : 'Stai usando Leggio dentro il browser: i libri importati qui non compaiono nell\'icona sulla schermata Home, che ha un archivio separato.'}`),
      await sezioneCopia()),
    h('p', { class: 'firma' }, 'Leggio · versione 0.16')),
  schede('impostazioni'));
}

// ---------------------------------------------------------------- avvio
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
if (installata()) chiediPersistenza();

// All'apertura si torna dove si era rimasti nell'ultima sessione.
if (!location.hash || location.hash === '#/') {
  try {
    const ultima = localStorage.getItem('leggio-ultima');
    if (ultima && ultima.startsWith('#/libro/')) history.replaceState(null, '', ultima);
  } catch { /* niente */ }
}

// Mini-barra dell'ascolto in sottofondo, sopra le schede.
import('./ascolto.js').then(({ seguiAscolto, stato, alterna, ferma }) => {
  const barra = h('div', { class: 'mini' });
  document.body.appendChild(barra);
  let url = null;
  const disegna = x => {
    barra.classList.toggle('visibile', !!x);
    if (!x) { barra.replaceChildren(); return; }
    if (url) URL.revokeObjectURL(url);
    url = x.copertina ? URL.createObjectURL(x.copertina) : null;
    barra.replaceChildren(
      h('a', { class: 'mini-apri', href: `#/libro/${x.libro}` },
        url ? h('img', { src: url, alt: '' }) : h('span', { class: 'mini-segno' }, icona('cuffie', 18)),
        h('span', { class: 'mini-testi' }, h('strong', {}, x.titolo), h('small', {}, x.capitolo))),
      h('button', { class: 'mini-play', 'aria-label': x.attivo ? 'Pausa' : 'Ascolta', onclick: () => alterna() }, icona(x.attivo ? 'pausa' : 'play', 22)),
      bottoneIcona('chiudi', 'Ferma l’ascolto', () => { ferma(); try { localStorage.removeItem('leggio-ascoltava'); } catch { /* niente */ } }, 'piccola'));
  };
  seguiAscolto(disegna);
  disegna(stato());
});
import('./audio.js').then(m => m.avviaControlli(l => {
  if (l) avviso(`Audio: ${l.scaricati.length} di ${l.capitoli.length} capitoli pronti`);
  if (!location.hash.startsWith('#/libro')) instrada().catch(mostraErrore);
}));
instrada().catch(mostraErrore);
