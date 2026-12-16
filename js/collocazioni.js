// Cartelle e argomenti dei libri.
// Un libro sta in una cartella (per esempio «NLP») e dentro la cartella in un argomento.
// All'import si leggono dal soggetto del PDF, scritto «Cartella › Argomento».
import { db } from './db.js';

export function daSoggetto(soggetto) {
  const parti = String(soggetto || '').split(/\s*›\s*/).map(x => x.trim()).filter(Boolean);
  if (parti.length < 2 || parti[0].length > 40) return null;
  return { cartella: parti[0], argomento: parti.slice(1).join(' › ') };
}

// Paper di studio importati con nomi diversi: si riconoscono dal titolo o dal nome del file
// e prendono cartella, argomento e titolo numerato. Le chiavi sono già normalizzate.
const NOTI = {
"nlp 01 text as data promesse e trappole": {
"titolo": "NLP 01 Text as Data, promesse e trappole",
"autore": "Grimmer, Stewart (2013)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"01 text as data promesse e trappole": {
"titolo": "NLP 01 Text as Data, promesse e trappole",
"autore": "Grimmer, Stewart (2013)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"grimmer stewart 01 text as data promesse e trappole": {
"titolo": "NLP 01 Text as Data, promesse e trappole",
"autore": "Grimmer, Stewart (2013)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"01 grimmer stewart 2013 text as data promise and pitfalls": {
"titolo": "NLP 01 Text as Data, promesse e trappole",
"autore": "Grimmer, Stewart (2013)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"nlp 02 social media for large studies of behavior": {
"titolo": "NLP 02 Social media for large studies of behavior",
"autore": "Ruths, Pfeffer (2014)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"02 social media for large studies of behavior": {
"titolo": "NLP 02 Social media for large studies of behavior",
"autore": "Ruths, Pfeffer (2014)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"ruths pfeffer 02 social media for large studies of behavior": {
"titolo": "NLP 02 Social media for large studies of behavior",
"autore": "Ruths, Pfeffer (2014)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"03 ruths pfeffer 2014 social media for large studies": {
"titolo": "NLP 02 Social media for large studies of behavior",
"autore": "Ruths, Pfeffer (2014)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"nlp 03 social data distorsioni e trappole di metodo": {
"titolo": "NLP 03 Social data, distorsioni e trappole di metodo",
"autore": "Olteanu et al. (2019)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"03 social data distorsioni e trappole di metodo": {
"titolo": "NLP 03 Social data, distorsioni e trappole di metodo",
"autore": "Olteanu et al. (2019)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"olteanu et al 03 social data distorsioni e trappole di metodo": {
"titolo": "NLP 03 Social data, distorsioni e trappole di metodo",
"autore": "Olteanu et al. (2019)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"04 olteanu 2019 social data biases and pitfalls": {
"titolo": "NLP 03 Social data, distorsioni e trappole di metodo",
"autore": "Olteanu et al. (2019)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"nlp 04 stimare le proporzioni il metodo readme": {
"titolo": "NLP 04 Stimare le proporzioni, il metodo ReadMe",
"autore": "Hopkins, King (2010)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"04 stimare le proporzioni il metodo readme": {
"titolo": "NLP 04 Stimare le proporzioni, il metodo ReadMe",
"autore": "Hopkins, King (2010)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"hopkins king 04 stimare le proporzioni il metodo readme": {
"titolo": "NLP 04 Stimare le proporzioni, il metodo ReadMe",
"autore": "Hopkins, King (2010)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"02 hopkins king 2010 readme estimating proportions": {
"titolo": "NLP 04 Stimare le proporzioni, il metodo ReadMe",
"autore": "Hopkins, King (2010)",
"cartella": "NLP",
"argomento": "Basi del metodo"
},
"nlp 05 trafilatura estrarre il testo dal web": {
"titolo": "NLP 05 Trafilatura, estrarre il testo dal web",
"autore": "Barbaresi (2021)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"05 trafilatura estrarre il testo dal web": {
"titolo": "NLP 05 Trafilatura, estrarre il testo dal web",
"autore": "Barbaresi (2021)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"barbaresi 05 trafilatura estrarre il testo dal web": {
"titolo": "NLP 05 Trafilatura, estrarre il testo dal web",
"autore": "Barbaresi (2021)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"05 barbaresi 2021 trafilatura": {
"titolo": "NLP 05 Trafilatura, estrarre il testo dal web",
"autore": "Barbaresi (2021)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"nlp 06 documentare c4 un corpus web enorme": {
"titolo": "NLP 06 Documentare C4, un corpus web enorme",
"autore": "Dodge et al. (2021)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"08 documentare c4 un corpus web enorme": {
"titolo": "NLP 06 Documentare C4, un corpus web enorme",
"autore": "Dodge et al. (2021)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"dodge et al 08 documentare c4 un corpus web enorme": {
"titolo": "NLP 06 Documentare C4, un corpus web enorme",
"autore": "Dodge et al. (2021)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"06 dodge 2021 documenting c4": {
"titolo": "NLP 06 Documentare C4, un corpus web enorme",
"autore": "Dodge et al. (2021)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"nlp 07 fineweb filtrare il web su larga scala": {
"titolo": "NLP 07 FineWeb, filtrare il web su larga scala",
"autore": "Penedo et al. (2024)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"09 fineweb filtrare il web su larga scala": {
"titolo": "NLP 07 FineWeb, filtrare il web su larga scala",
"autore": "Penedo et al. (2024)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"penedo et al 09 fineweb filtrare il web su larga scala": {
"titolo": "NLP 07 FineWeb, filtrare il web su larga scala",
"autore": "Penedo et al. (2024)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"07 penedo 2024 fineweb": {
"titolo": "NLP 07 FineWeb, filtrare il web su larga scala",
"autore": "Penedo et al. (2024)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"nlp 08 fineweb2 la stessa pipeline per ogni lingua": {
"titolo": "NLP 08 FineWeb2, la stessa pipeline per ogni lingua",
"autore": "Penedo et al. (2025)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"10 fineweb2 la stessa pipeline per ogni lingua": {
"titolo": "NLP 08 FineWeb2, la stessa pipeline per ogni lingua",
"autore": "Penedo et al. (2025)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"penedo et al 10 fineweb2 la stessa pipeline per ogni lingua": {
"titolo": "NLP 08 FineWeb2, la stessa pipeline per ogni lingua",
"autore": "Penedo et al. (2025)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"08 penedo 2025 fineweb2 every language": {
"titolo": "NLP 08 FineWeb2, la stessa pipeline per ogni lingua",
"autore": "Penedo et al. (2025)",
"cartella": "NLP",
"argomento": "Dal web all'archivio"
},
"nlp 09 simhash quasi doppioni nel crawling": {
"titolo": "NLP 09 SimHash, quasi doppioni nel crawling",
"autore": "Manku et al. (2007)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"06 simhash quasi doppioni nel crawling": {
"titolo": "NLP 09 SimHash, quasi doppioni nel crawling",
"autore": "Manku et al. (2007)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"manku et al 06 simhash quasi doppioni nel crawling": {
"titolo": "NLP 09 SimHash, quasi doppioni nel crawling",
"autore": "Manku et al. (2007)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"04 manku 2007 simhash near duplicates": {
"titolo": "NLP 09 SimHash, quasi doppioni nel crawling",
"autore": "Manku et al. (2007)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"nlp 10 riuso testuale nelle notizie su larga scala": {
"titolo": "NLP 10 Riuso testuale nelle notizie su larga scala",
"autore": "Nicholls (2019)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"07 riuso testuale nelle notizie su larga scala": {
"titolo": "NLP 10 Riuso testuale nelle notizie su larga scala",
"autore": "Nicholls (2019)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"nicholls 07 riuso testuale nelle notizie su larga scala": {
"titolo": "NLP 10 Riuso testuale nelle notizie su larga scala",
"autore": "Nicholls (2019)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"05 nicholls 2019 textual reuse in news at scale": {
"titolo": "NLP 10 Riuso testuale nelle notizie su larga scala",
"autore": "Nicholls (2019)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"nlp 11 clustering multilingue di notizie in flusso": {
"titolo": "NLP 11 Clustering multilingue di notizie in flusso",
"autore": "Miranda et al. (2018)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"38 clustering multilingue di notizie in flusso": {
"titolo": "NLP 11 Clustering multilingue di notizie in flusso",
"autore": "Miranda et al. (2018)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"miranda et al 38 clustering multilingue di notizie in flusso": {
"titolo": "NLP 11 Clustering multilingue di notizie in flusso",
"autore": "Miranda et al. (2018)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"06 miranda 2018 multilingual clustering streaming news": {
"titolo": "NLP 11 Clustering multilingue di notizie in flusso",
"autore": "Miranda et al. (2018)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"nlp 12 semeval 2022 task 8 somiglianza fra notizie": {
"titolo": "NLP 12 SemEval 2022 Task 8, somiglianza fra notizie",
"autore": "Chen et al. (2022)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"39 semeval 2022 task 8 somiglianza fra notizie": {
"titolo": "NLP 12 SemEval 2022 Task 8, somiglianza fra notizie",
"autore": "Chen et al. (2022)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"chen et al 39 semeval 2022 task 8 somiglianza fra notizie": {
"titolo": "NLP 12 SemEval 2022 Task 8, somiglianza fra notizie",
"autore": "Chen et al. (2022)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"07 chen 2022 semeval task 8 news similarity": {
"titolo": "NLP 12 SemEval 2022 Task 8, somiglianza fra notizie",
"autore": "Chen et al. (2022)",
"cartella": "NLP",
"argomento": "Doppioni e storie"
},
"nlp 13 chatgpt supera i crowd worker nell annotazione": {
"titolo": "NLP 13 ChatGPT supera i crowd worker nell'annotazione",
"autore": "Gilardi et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"11 chatgpt supera i crowd worker nell annotazione": {
"titolo": "NLP 13 ChatGPT supera i crowd worker nell'annotazione",
"autore": "Gilardi et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"gilardi et al 11 chatgpt supera i crowd worker nell annotazione": {
"titolo": "NLP 13 ChatGPT supera i crowd worker nell'annotazione",
"autore": "Gilardi et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"09 gilardi 2023 chatgpt outperforms crowd workers": {
"titolo": "NLP 13 ChatGPT supera i crowd worker nell'annotazione",
"autore": "Gilardi et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"nlp 14 gli llm possono trasformare le scienze sociali computazionali": {
"titolo": "NLP 14 Gli LLM possono trasformare le scienze sociali computazionali?",
"autore": "Ziems et al. (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"12 gli llm possono trasformare le scienze sociali computazionali": {
"titolo": "NLP 14 Gli LLM possono trasformare le scienze sociali computazionali?",
"autore": "Ziems et al. (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"ziems et al 12 gli llm possono trasformare le scienze sociali computazionali": {
"titolo": "NLP 14 Gli LLM possono trasformare le scienze sociali computazionali?",
"autore": "Ziems et al. (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"10 ziems 2024 can llms transform computational social science": {
"titolo": "NLP 14 Gli LLM possono trasformare le scienze sociali computazionali?",
"autore": "Ziems et al. (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"nlp 15 l annotazione con ai generativa richiede validazione": {
"titolo": "NLP 15 L'annotazione con AI generativa richiede validazione",
"autore": "Pangakis et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"13 l annotazione con ai generativa richiede validazione": {
"titolo": "NLP 15 L'annotazione con AI generativa richiede validazione",
"autore": "Pangakis et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"pangakis et al 13 l annotazione con ai generativa richiede validazione": {
"titolo": "NLP 15 L'annotazione con AI generativa richiede validazione",
"autore": "Pangakis et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"11 pangakis 2023 automated annotation requires validation": {
"titolo": "NLP 15 L'annotazione con AI generativa richiede validazione",
"autore": "Pangakis et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"nlp 16 in context learning o fine tuning per classificare": {
"titolo": "NLP 16 In-context learning o fine-tuning per classificare",
"autore": "Edwards, Camacho-Collados (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"14 in context learning o fine tuning per classificare": {
"titolo": "NLP 16 In-context learning o fine-tuning per classificare",
"autore": "Edwards, Camacho-Collados (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"edwards camacho collados 14 in context learning o fine tuning per classificare": {
"titolo": "NLP 16 In-context learning o fine-tuning per classificare",
"autore": "Edwards, Camacho-Collados (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"12 edwards camacho collados 2024 in context learning vs fine tuning": {
"titolo": "NLP 16 In-context learning o fine-tuning per classificare",
"autore": "Edwards, Camacho-Collados (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"nlp 17 i modelli piccoli addestrati battono ancora lo zero shot": {
"titolo": "NLP 17 I modelli piccoli addestrati battono ancora lo zero-shot",
"autore": "Bucher, Martini (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"15 i modelli piccoli addestrati battono ancora lo zero shot": {
"titolo": "NLP 17 I modelli piccoli addestrati battono ancora lo zero-shot",
"autore": "Bucher, Martini (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"bucher martini 15 i modelli piccoli addestrati battono ancora lo zero shot": {
"titolo": "NLP 17 I modelli piccoli addestrati battono ancora lo zero-shot",
"autore": "Bucher, Martini (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"13 bucher martini 2024 fine tuned small models beat zero shot": {
"titolo": "NLP 17 I modelli piccoli addestrati battono ancora lo zero-shot",
"autore": "Bucher, Martini (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"nlp 18 sensibilita dei modelli alla formattazione del prompt": {
"titolo": "NLP 18 Sensibilità dei modelli alla formattazione del prompt",
"autore": "Sclar et al. (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"16 sensibilita dei modelli alla formattazione del prompt": {
"titolo": "NLP 18 Sensibilità dei modelli alla formattazione del prompt",
"autore": "Sclar et al. (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"sclar et al 16 sensibilita dei modelli alla formattazione del prompt": {
"titolo": "NLP 18 Sensibilità dei modelli alla formattazione del prompt",
"autore": "Sclar et al. (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"16 sclar 2024 prompt formatting sensitivity": {
"titolo": "NLP 18 Sensibilità dei modelli alla formattazione del prompt",
"autore": "Sclar et al. (2024)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"nlp 19 setfit classificare con pochi esempi": {
"titolo": "NLP 19 SetFit, classificare con pochi esempi",
"autore": "Tunstall et al. (2022)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"17 setfit classificare con pochi esempi": {
"titolo": "NLP 19 SetFit, classificare con pochi esempi",
"autore": "Tunstall et al. (2022)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"tunstall et al 17 setfit classificare con pochi esempi": {
"titolo": "NLP 19 SetFit, classificare con pochi esempi",
"autore": "Tunstall et al. (2022)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"14 tunstall 2022 setfit few shot": {
"titolo": "NLP 19 SetFit, classificare con pochi esempi",
"autore": "Tunstall et al. (2022)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"nlp 20 distilling step by step": {
"titolo": "NLP 20 Distilling step-by-step",
"autore": "Hsieh et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"18 distilling step by step": {
"titolo": "NLP 20 Distilling step-by-step",
"autore": "Hsieh et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"hsieh et al 18 distilling step by step": {
"titolo": "NLP 20 Distilling step-by-step",
"autore": "Hsieh et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"15 hsieh 2023 distilling step by step": {
"titolo": "NLP 20 Distilling step-by-step",
"autore": "Hsieh et al. (2023)",
"cartella": "NLP",
"argomento": "Classificare con gli LLM"
},
"nlp 21 etichette imperfette e inferenza a valle dsl": {
"titolo": "NLP 21 Etichette imperfette e inferenza a valle, DSL",
"autore": "Egami et al. (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"19 etichette imperfette e inferenza a valle dsl": {
"titolo": "NLP 21 Etichette imperfette e inferenza a valle, DSL",
"autore": "Egami et al. (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"egami et al 19 etichette imperfette e inferenza a valle dsl": {
"titolo": "NLP 21 Etichette imperfette e inferenza a valle, DSL",
"autore": "Egami et al. (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"18 egami 2023 imperfect surrogates downstream inference dsl": {
"titolo": "NLP 21 Etichette imperfette e inferenza a valle, DSL",
"autore": "Egami et al. (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"nlp 22 prediction powered inference": {
"titolo": "NLP 22 Prediction-powered inference",
"autore": "Angelopoulos et al. (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"20 prediction powered inference": {
"titolo": "NLP 22 Prediction-powered inference",
"autore": "Angelopoulos et al. (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"angelopoulos et al 20 prediction powered inference": {
"titolo": "NLP 22 Prediction-powered inference",
"autore": "Angelopoulos et al. (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"17 angelopoulos 2023 prediction powered inference": {
"titolo": "NLP 22 Prediction-powered inference",
"autore": "Angelopoulos et al. (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"nlp 23 learning to quantify il libro": {
"titolo": "NLP 23 Learning to Quantify, il libro",
"autore": "Esuli, Fabris, Moreo, Sebastiani (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"21 learning to quantify il libro": {
"titolo": "NLP 23 Learning to Quantify, il libro",
"autore": "Esuli, Fabris, Moreo, Sebastiani (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"esuli fabris moreo sebastiani 21 learning to quantify il libro": {
"titolo": "NLP 23 Learning to Quantify, il libro",
"autore": "Esuli, Fabris, Moreo, Sebastiani (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"19 esuli fabris moreo sebastiani 2023 learning to quantify libro": {
"titolo": "NLP 23 Learning to Quantify, il libro",
"autore": "Esuli, Fabris, Moreo, Sebastiani (2023)",
"cartella": "NLP",
"argomento": "Stimare le quote"
},
"nlp 24 bertopic": {
"titolo": "NLP 24 BERTopic",
"autore": "Grootendorst (2022)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"22 bertopic": {
"titolo": "NLP 24 BERTopic",
"autore": "Grootendorst (2022)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"grootendorst 22 bertopic": {
"titolo": "NLP 24 BERTopic",
"autore": "Grootendorst (2022)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"20 grootendorst 2022 bertopic": {
"titolo": "NLP 24 BERTopic",
"autore": "Grootendorst (2022)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"nlp 25 la valutazione automatica dei topic model e rotta": {
"titolo": "NLP 25 La valutazione automatica dei topic model è rotta?",
"autore": "Hoyle et al. (2021)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"23 la valutazione automatica dei topic model e rotta": {
"titolo": "NLP 25 La valutazione automatica dei topic model è rotta?",
"autore": "Hoyle et al. (2021)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"hoyle et al 23 la valutazione automatica dei topic model e rotta": {
"titolo": "NLP 25 La valutazione automatica dei topic model è rotta?",
"autore": "Hoyle et al. (2021)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"22 hoyle 2021 is automated topic evaluation broken": {
"titolo": "NLP 25 La valutazione automatica dei topic model è rotta?",
"autore": "Hoyle et al. (2021)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"nlp 26 topicgpt": {
"titolo": "NLP 26 TopicGPT",
"autore": "Pham et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"24 topicgpt": {
"titolo": "NLP 26 TopicGPT",
"autore": "Pham et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"pham et al 24 topicgpt": {
"titolo": "NLP 26 TopicGPT",
"autore": "Pham et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"21 pham 2024 topicgpt": {
"titolo": "NLP 26 TopicGPT",
"autore": "Pham et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"nlp 27 multilingual e5 embedding multilingue": {
"titolo": "NLP 27 Multilingual E5, embedding multilingue",
"autore": "Wang et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"25 multilingual e5 embedding multilingue": {
"titolo": "NLP 27 Multilingual E5, embedding multilingue",
"autore": "Wang et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"wang et al 25 multilingual e5 embedding multilingue": {
"titolo": "NLP 27 Multilingual E5, embedding multilingue",
"autore": "Wang et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"23 wang 2024 multilingual e5 embeddings": {
"titolo": "NLP 27 Multilingual E5, embedding multilingue",
"autore": "Wang et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"nlp 28 bge m3 embedding multilingue": {
"titolo": "NLP 28 BGE-M3, embedding multilingue",
"autore": "Chen et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"26 bge m3 embedding multilingue": {
"titolo": "NLP 28 BGE-M3, embedding multilingue",
"autore": "Chen et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"chen et al 26 bge m3 embedding multilingue": {
"titolo": "NLP 28 BGE-M3, embedding multilingue",
"autore": "Chen et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"24 chen 2024 bge m3 embeddings": {
"titolo": "NLP 28 BGE-M3, embedding multilingue",
"autore": "Chen et al. (2024)",
"cartella": "NLP",
"argomento": "Temi ed embedding"
},
"nlp 29 llm e riassunti di notizie": {
"titolo": "NLP 29 LLM e riassunti di notizie",
"autore": "Zhang et al. (2024)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"27 llm e riassunti di notizie": {
"titolo": "NLP 29 LLM e riassunti di notizie",
"autore": "Zhang et al. (2024)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"zhang et al 27 llm e riassunti di notizie": {
"titolo": "NLP 29 LLM e riassunti di notizie",
"autore": "Zhang et al. (2024)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"25 zhang 2024 benchmarking llms for news summarization": {
"titolo": "NLP 29 LLM e riassunti di notizie",
"autore": "Zhang et al. (2024)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"nlp 30 allucinazioni nei riassunti di piu documenti": {
"titolo": "NLP 30 Allucinazioni nei riassunti di più documenti",
"autore": "Belém et al. (2025)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"28 allucinazioni nei riassunti di piu documenti": {
"titolo": "NLP 30 Allucinazioni nei riassunti di più documenti",
"autore": "Belém et al. (2025)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"belem et al 28 allucinazioni nei riassunti di piu documenti": {
"titolo": "NLP 30 Allucinazioni nei riassunti di più documenti",
"autore": "Belém et al. (2025)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"26 belem 2025 hallucination in multi document summarization": {
"titolo": "NLP 30 Allucinazioni nei riassunti di più documenti",
"autore": "Belém et al. (2025)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"nlp 31 minicheck verificare i riassunti sulle fonti": {
"titolo": "NLP 31 MiniCheck, verificare i riassunti sulle fonti",
"autore": "Tang et al. (2024)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"29 minicheck verificare i riassunti sulle fonti": {
"titolo": "NLP 31 MiniCheck, verificare i riassunti sulle fonti",
"autore": "Tang et al. (2024)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"tang et al 29 minicheck verificare i riassunti sulle fonti": {
"titolo": "NLP 31 MiniCheck, verificare i riassunti sulle fonti",
"autore": "Tang et al. (2024)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"27 tang 2024 minicheck fact checking summaries": {
"titolo": "NLP 31 MiniCheck, verificare i riassunti sulle fonti",
"autore": "Tang et al. (2024)",
"cartella": "NLP",
"argomento": "Riassunti e rassegna"
},
"nlp 32 alberto bert italiano per i social": {
"titolo": "NLP 32 AlBERTo, BERT italiano per i social",
"autore": "Polignano et al. (2019)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"30 alberto bert italiano per i social": {
"titolo": "NLP 32 AlBERTo, BERT italiano per i social",
"autore": "Polignano et al. (2019)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"polignano et al 30 alberto bert italiano per i social": {
"titolo": "NLP 32 AlBERTo, BERT italiano per i social",
"autore": "Polignano et al. (2019)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"30 polignano 2019 alberto italian bert for social": {
"titolo": "NLP 32 AlBERTo, BERT italiano per i social",
"autore": "Polignano et al. (2019)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"nlp 33 feel it emozioni e sentiment in italiano": {
"titolo": "NLP 33 FEEL-IT, emozioni e sentiment in italiano",
"autore": "Bianchi et al. (2021)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"31 feel it emozioni e sentiment in italiano": {
"titolo": "NLP 33 FEEL-IT, emozioni e sentiment in italiano",
"autore": "Bianchi et al. (2021)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"bianchi et al 31 feel it emozioni e sentiment in italiano": {
"titolo": "NLP 33 FEEL-IT, emozioni e sentiment in italiano",
"autore": "Bianchi et al. (2021)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"29 bianchi 2021 feel it italian emotion sentiment": {
"titolo": "NLP 33 FEEL-IT, emozioni e sentiment in italiano",
"autore": "Bianchi et al. (2021)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"nlp 34 xlm t modello multilingue per twitter": {
"titolo": "NLP 34 XLM-T, modello multilingue per Twitter",
"autore": "Barbieri et al. (2022)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"32 xlm t modello multilingue per twitter": {
"titolo": "NLP 34 XLM-T, modello multilingue per Twitter",
"autore": "Barbieri et al. (2022)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"barbieri et al 32 xlm t modello multilingue per twitter": {
"titolo": "NLP 34 XLM-T, modello multilingue per Twitter",
"autore": "Barbieri et al. (2022)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"28 barbieri 2022 xlm t multilingual twitter model": {
"titolo": "NLP 34 XLM-T, modello multilingue per Twitter",
"autore": "Barbieri et al. (2022)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"nlp 35 calamita llm alla prova in italiano": {
"titolo": "NLP 35 CALAMITA, LLM alla prova in italiano",
"autore": "Attanasio et al. (2024)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"33 calamita llm alla prova in italiano": {
"titolo": "NLP 35 CALAMITA, LLM alla prova in italiano",
"autore": "Attanasio et al. (2024)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"attanasio et al 33 calamita llm alla prova in italiano": {
"titolo": "NLP 35 CALAMITA, LLM alla prova in italiano",
"autore": "Attanasio et al. (2024)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"31 attanasio 2024 calamita italian llm benchmark": {
"titolo": "NLP 35 CALAMITA, LLM alla prova in italiano",
"autore": "Attanasio et al. (2024)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"nlp 36 llm nel ciclo di annotazione elezioni italiane": {
"titolo": "NLP 36 LLM nel ciclo di annotazione, elezioni italiane",
"autore": "Marino, Giglietto (2024)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"34 llm nel ciclo di annotazione elezioni italiane": {
"titolo": "NLP 36 LLM nel ciclo di annotazione, elezioni italiane",
"autore": "Marino, Giglietto (2024)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"marino giglietto 34 llm nel ciclo di annotazione elezioni italiane": {
"titolo": "NLP 36 LLM nel ciclo di annotazione, elezioni italiane",
"autore": "Marino, Giglietto (2024)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"33 marino giglietto 2024 llms in the loop italian elections": {
"titolo": "NLP 36 LLM nel ciclo di annotazione, elezioni italiane",
"autore": "Marino, Giglietto (2024)",
"cartella": "NLP",
"argomento": "Social in italiano"
},
"g 01 knowledge graphs": {
"titolo": "G 01 Knowledge Graphs",
"autore": "Hogan et al. (2021)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"35 knowledge graphs": {
"titolo": "G 01 Knowledge Graphs",
"autore": "Hogan et al. (2021)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"hogan et al 35 knowledge graphs": {
"titolo": "G 01 Knowledge Graphs",
"autore": "Hogan et al. (2021)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"01 hogan 2021 knowledge graphs survey": {
"titolo": "G 01 Knowledge Graphs",
"autore": "Hogan et al. (2021)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"g 02 ontology development 101": {
"titolo": "G 02 Ontology Development 101",
"autore": "Noy, McGuinness (2001)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"36 ontology development 101": {
"titolo": "G 02 Ontology Development 101",
"autore": "Noy, McGuinness (2001)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"noy mcguinness 36 ontology development 101": {
"titolo": "G 02 Ontology Development 101",
"autore": "Noy, McGuinness (2001)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"02 noy mcguinness 2001 ontology development 101": {
"titolo": "G 02 Ontology Development 101",
"autore": "Noy, McGuinness (2001)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"g 03 unire llm e knowledge graph roadmap": {
"titolo": "G 03 Unire LLM e knowledge graph, roadmap",
"autore": "Pan et al. (2024)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"37 unire llm e knowledge graph roadmap": {
"titolo": "G 03 Unire LLM e knowledge graph, roadmap",
"autore": "Pan et al. (2024)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"pan et al 37 unire llm e knowledge graph roadmap": {
"titolo": "G 03 Unire LLM e knowledge graph, roadmap",
"autore": "Pan et al. (2024)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"03 pan 2024 unifying llms and kgs roadmap": {
"titolo": "G 03 Unire LLM e knowledge graph, roadmap",
"autore": "Pan et al. (2024)",
"cartella": "Graph",
"argomento": "Fondamenti"
},
"g 04 gliner2 estrazione multi compito": {
"titolo": "G 04 GLiNER2, estrazione multi-compito",
"autore": "Zaratiana et al. (2025)",
"cartella": "Graph",
"argomento": "Entità"
},
"40 gliner2 estrazione multi compito": {
"titolo": "G 04 GLiNER2, estrazione multi-compito",
"autore": "Zaratiana et al. (2025)",
"cartella": "Graph",
"argomento": "Entità"
},
"zaratiana et al 40 gliner2 estrazione multi compito": {
"titolo": "G 04 GLiNER2, estrazione multi-compito",
"autore": "Zaratiana et al. (2025)",
"cartella": "Graph",
"argomento": "Entità"
},
"08 gliner2 2025 multi task extraction": {
"titolo": "G 04 GLiNER2, estrazione multi-compito",
"autore": "Zaratiana et al. (2025)",
"cartella": "Graph",
"argomento": "Entità"
},
"g 05 mgenre entity linking multilingue": {
"titolo": "G 05 mGENRE, entity linking multilingue",
"autore": "De Cao et al. (2022)",
"cartella": "Graph",
"argomento": "Entità"
},
"41 mgenre entity linking multilingue": {
"titolo": "G 05 mGENRE, entity linking multilingue",
"autore": "De Cao et al. (2022)",
"cartella": "Graph",
"argomento": "Entità"
},
"de cao et al 41 mgenre entity linking multilingue": {
"titolo": "G 05 mGENRE, entity linking multilingue",
"autore": "De Cao et al. (2022)",
"cartella": "Graph",
"argomento": "Entità"
},
"09 de cao 2022 mgenre multilingual entity linking": {
"titolo": "G 05 mGENRE, entity linking multilingue",
"autore": "De Cao et al. (2022)",
"cartella": "Graph",
"argomento": "Entità"
},
"g 06 relik entity linking veloce": {
"titolo": "G 06 ReLiK, entity linking veloce",
"autore": "Orlando et al. (2024)",
"cartella": "Graph",
"argomento": "Entità"
},
"42 relik entity linking veloce": {
"titolo": "G 06 ReLiK, entity linking veloce",
"autore": "Orlando et al. (2024)",
"cartella": "Graph",
"argomento": "Entità"
},
"orlando et al 42 relik entity linking veloce": {
"titolo": "G 06 ReLiK, entity linking veloce",
"autore": "Orlando et al. (2024)",
"cartella": "Graph",
"argomento": "Entità"
},
"10 orlando 2024 relik": {
"titolo": "G 06 ReLiK, entity linking veloce",
"autore": "Orlando et al. (2024)",
"cartella": "Graph",
"argomento": "Entità"
},
"g 07 arter entity linking con llm solo sui casi difficili": {
"titolo": "G 07 ARTER, entity linking con LLM solo sui casi difficili",
"autore": "Li et al. (2025)",
"cartella": "Graph",
"argomento": "Entità"
},
"43 arter entity linking con llm solo sui casi difficili": {
"titolo": "G 07 ARTER, entity linking con LLM solo sui casi difficili",
"autore": "Li et al. (2025)",
"cartella": "Graph",
"argomento": "Entità"
},
"li et al 43 arter entity linking con llm solo sui casi difficili": {
"titolo": "G 07 ARTER, entity linking con LLM solo sui casi difficili",
"autore": "Li et al. (2025)",
"cartella": "Graph",
"argomento": "Entità"
},
"11 li 2025 arter entity linking routing llm": {
"titolo": "G 07 ARTER, entity linking con LLM solo sui casi difficili",
"autore": "Li et al. (2025)",
"cartella": "Graph",
"argomento": "Entità"
},
"g 08 generare ontologie con gli llm": {
"titolo": "G 08 Generare ontologie con gli LLM",
"autore": "Lippolis et al. (2025)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"44 generare ontologie con gli llm": {
"titolo": "G 08 Generare ontologie con gli LLM",
"autore": "Lippolis et al. (2025)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"lippolis et al 44 generare ontologie con gli llm": {
"titolo": "G 08 Generare ontologie con gli LLM",
"autore": "Lippolis et al. (2025)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"12 lippolis 2025 ontology generation with llms": {
"titolo": "G 08 Generare ontologie con gli LLM",
"autore": "Lippolis et al. (2025)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"g 09 edc extract define canonicalize": {
"titolo": "G 09 EDC, Extract Define Canonicalize",
"autore": "Zhang, Soh (2024)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"45 edc extract define canonicalize": {
"titolo": "G 09 EDC, Extract Define Canonicalize",
"autore": "Zhang, Soh (2024)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"zhang soh 45 edc extract define canonicalize": {
"titolo": "G 09 EDC, Extract Define Canonicalize",
"autore": "Zhang, Soh (2024)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"13 zhang soh 2024 edc extract define canonicalize": {
"titolo": "G 09 EDC, Extract Define Canonicalize",
"autore": "Zhang, Soh (2024)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"g 10 kggen grafi dal testo con llm": {
"titolo": "G 10 KGGen, grafi dal testo con LLM",
"autore": "Mo et al. (2025)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"46 kggen grafi dal testo con llm": {
"titolo": "G 10 KGGen, grafi dal testo con LLM",
"autore": "Mo et al. (2025)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"mo et al 46 kggen grafi dal testo con llm": {
"titolo": "G 10 KGGen, grafi dal testo con LLM",
"autore": "Mo et al. (2025)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"14 mo 2025 kggen": {
"titolo": "G 10 KGGen, grafi dal testo con LLM",
"autore": "Mo et al. (2025)",
"cartella": "Graph",
"argomento": "Ontologie e costruzione con LLM"
},
"g 11 graphrag dal locale al globale": {
"titolo": "G 11 GraphRAG, dal locale al globale",
"autore": "Edge et al. (2024)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"47 graphrag dal locale al globale": {
"titolo": "G 11 GraphRAG, dal locale al globale",
"autore": "Edge et al. (2024)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"edge et al 47 graphrag dal locale al globale": {
"titolo": "G 11 GraphRAG, dal locale al globale",
"autore": "Edge et al. (2024)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"15 edge 2024 graphrag local to global": {
"titolo": "G 11 GraphRAG, dal locale al globale",
"autore": "Edge et al. (2024)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"g 12 rag contro graphrag valutazione": {
"titolo": "G 12 RAG contro GraphRAG, valutazione",
"autore": "Han et al. (2025)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"48 rag contro graphrag valutazione": {
"titolo": "G 12 RAG contro GraphRAG, valutazione",
"autore": "Han et al. (2025)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"han et al 48 rag contro graphrag valutazione": {
"titolo": "G 12 RAG contro GraphRAG, valutazione",
"autore": "Han et al. (2025)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"16 han 2025 rag vs graphrag evaluation": {
"titolo": "G 12 RAG contro GraphRAG, valutazione",
"autore": "Han et al. (2025)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"g 13 zep e graphiti grafo temporale": {
"titolo": "G 13 Zep e Graphiti, grafo temporale",
"autore": "Rasmussen et al. (2025)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"49 zep e graphiti grafo temporale": {
"titolo": "G 13 Zep e Graphiti, grafo temporale",
"autore": "Rasmussen et al. (2025)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"rasmussen et al 49 zep e graphiti grafo temporale": {
"titolo": "G 13 Zep e Graphiti, grafo temporale",
"autore": "Rasmussen et al. (2025)",
"cartella": "Graph",
"argomento": "GraphRAG"
},
"17 rasmussen 2025 zep graphiti temporal kg": {
"titolo": "G 13 Zep e Graphiti, grafo temporale",
"autore": "Rasmussen et al. (2025)",
"cartella": "Graph",
"argomento": "GraphRAG"
}
};
const VERSIONE_NOTI = 2;

const chiave = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/\.[a-z0-9]{2,5}$/, '').replace(/[^a-z0-9]+/g, ' ').trim();

export async function sistemaNoti(libri) {
  let cambiati = 0;
  for (const l of libri) {
    // Ogni libro si controlla una volta sola per versione della mappa: il file originale pesa.
    if ((l.notiControllati || 0) >= VERSIONE_NOTI) continue;
    let voce = NOTI[chiave(l.titolo)];
    // Il nome del file si guarda solo per i PDF importati da quando esistono i paper di studio.
    if (!voce && l.formato === 'pdf' && (l.aggiunto || 0) > Date.parse('2026-12-15T00:00:00Z')) {
      try { const o = await db.get('originali', l.id); voce = o && NOTI[chiave(o.nome)]; } catch { /* niente */ }
    }
    // Un libro messo a mano in una cartella sua non si sposta.
    if (voce && (!l.cartella || l.cartella === 'Studio' || l.cartella === voce.cartella)) {
      Object.assign(l, { titolo: voce.titolo, cartella: voce.cartella, argomento: voce.argomento });
      if (!l.autore) l.autore = voce.autore;
      cambiati++;
    }
    l.notiControllati = VERSIONE_NOTI;
    await db.put('libri', l);
  }
  return cambiati;
}

export const nomiCartelle = libri => [...new Set(libri.map(l => l.cartella).filter(Boolean))].sort((a, b) => a.localeCompare(b));
export const nomiArgomenti = (libri, cartella) => [...new Set(libri.filter(l => l.cartella === cartella).map(l => l.argomento).filter(Boolean))];
