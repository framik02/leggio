// Cartelle e argomenti dei libri.
// Un libro sta in una cartella (per esempio «Studio») e dentro la cartella in un argomento.
// All'import si leggono dal soggetto del PDF, scritto «Cartella › Argomento».
import { db } from './db.js';

export function daSoggetto(soggetto) {
  const parti = String(soggetto || '').split(/\s*›\s*/).map(x => x.trim()).filter(Boolean);
  if (parti.length < 2 || parti[0].length > 40) return null;
  return { cartella: parti[0], argomento: parti.slice(1).join(' › ') };
}

// Paper già importati prima che esistessero le cartelle: si riconoscono dal titolo.
const NOTI = {
 "01 Text as Data, promesse e trappole": "Metodo e misura",
 "02 Social media for large studies of behavior": "Metodo e misura",
 "03 Social data, distorsioni e trappole di metodo": "Metodo e misura",
 "04 Stimare le proporzioni, il metodo ReadMe": "Metodo e misura",
 "05 Trafilatura, estrarre il testo dal web": "Dal web all'archivio",
 "06 SimHash, quasi doppioni nel crawling": "Doppioni e storie",
 "07 Riuso testuale nelle notizie su larga scala": "Doppioni e storie",
 "08 Documentare C4, un corpus web enorme": "Dal web all'archivio",
 "09 FineWeb, filtrare il web su larga scala": "Dal web all'archivio",
 "10 FineWeb2, la stessa pipeline per ogni lingua": "Dal web all'archivio",
 "11 ChatGPT supera i crowd worker nell'annotazione": "Classificare con gli LLM",
 "12 Gli LLM possono trasformare le scienze sociali computazionali?": "Classificare con gli LLM",
 "13 L'annotazione con AI generativa richiede validazione": "Classificare con gli LLM",
 "14 In-context learning o fine-tuning per classificare": "Classificare con gli LLM",
 "15 I modelli piccoli addestrati battono ancora lo zero-shot": "Classificare con gli LLM",
 "16 Sensibilità dei modelli alla formattazione del prompt": "Classificare con gli LLM",
 "17 SetFit, classificare con pochi esempi": "Classificare con gli LLM",
 "18 Distilling step-by-step": "Classificare con gli LLM",
 "19 Etichette imperfette e inferenza a valle, DSL": "Metodo e misura",
 "20 Prediction-powered inference": "Metodo e misura",
 "21 Learning to Quantify, il libro": "Metodo e misura",
 "22 BERTopic": "Temi ed embedding",
 "23 La valutazione automatica dei topic model è rotta?": "Temi ed embedding",
 "24 TopicGPT": "Temi ed embedding",
 "25 Multilingual E5, embedding multilingue": "Temi ed embedding",
 "26 BGE-M3, embedding multilingue": "Temi ed embedding",
 "27 LLM e riassunti di notizie": "Riassunti e rassegna",
 "28 Allucinazioni nei riassunti di più documenti": "Riassunti e rassegna",
 "29 MiniCheck, verificare i riassunti sulle fonti": "Riassunti e rassegna",
 "30 AlBERTo, BERT italiano per i social": "Social in italiano",
 "31 FEEL-IT, emozioni e sentiment in italiano": "Social in italiano",
 "32 XLM-T, modello multilingue per Twitter": "Social in italiano",
 "33 CALAMITA, LLM alla prova in italiano": "Social in italiano",
 "34 LLM nel ciclo di annotazione, elezioni italiane": "Social in italiano",
 "35 Knowledge Graphs": "Knowledge graph e ontologie",
 "36 Ontology Development 101": "Knowledge graph e ontologie",
 "37 Unire LLM e knowledge graph, roadmap": "Knowledge graph e ontologie",
 "38 Clustering multilingue di notizie in flusso": "Doppioni e storie",
 "39 SemEval 2022 Task 8, somiglianza fra notizie": "Doppioni e storie",
 "40 GLiNER2, estrazione multi-compito": "Entità",
 "41 mGENRE, entity linking multilingue": "Entità",
 "42 ReLiK, entity linking veloce": "Entità",
 "43 ARTER, entity linking con LLM solo sui casi difficili": "Entità",
 "44 Generare ontologie con gli LLM": "Knowledge graph e ontologie",
 "45 EDC, Extract Define Canonicalize": "Knowledge graph e ontologie",
 "46 KGGen, grafi dal testo con LLM": "Knowledge graph e ontologie",
 "47 GraphRAG, dal locale al globale": "GraphRAG",
 "48 RAG contro GraphRAG, valutazione": "GraphRAG",
 "49 Zep e Graphiti, grafo temporale": "GraphRAG"
};

export async function sistemaNoti(libri) {
  let cambiati = 0;
  for (const l of libri) {
    if (l.cartella || !NOTI[l.titolo]) continue;
    l.cartella = 'Studio';
    l.argomento = NOTI[l.titolo];
    await db.put('libri', l);
    cambiati++;
  }
  return cambiati;
}

export const nomiCartelle = libri => [...new Set(libri.map(l => l.cartella).filter(Boolean))].sort((a, b) => a.localeCompare(b));
export const nomiArgomenti = (libri, cartella) => [...new Set(libri.filter(l => l.cartella === cartella).map(l => l.argomento).filter(Boolean))];
