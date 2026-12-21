# Arte, Mitologia e Letteratura — prossima fase editoriale

Branch `codex/arte-mito-giochi`. La struttura dei giochi è stata concordata: 7 zone, 19 prove indipendenti e 79 round ed elementi. La soglia attuale è 14/19; le ricompense e i costi saranno definiti nella fase di rifinitura.

## Ordine di lavoro

1. Definire le domande e le soluzioni insieme all'autore, una zona alla volta.
2. Individuare i media necessari, raccogliere le fonti e preparare le eventuali varianti, ritagli e mascherature.
3. Inserire i contenuti approvati nel catalogo `src/data/categories/arte-mito-letteratura.json` e collegare gli asset locali. I media schematici del prototipo sono in `public/arte-mito/prototipo/`.
4. Elevare il design e la UI/UX. Definire soglie, crediti, costi, ambientazione, personaggi, dialoghi, audio, premio, artefatto ed effetti.
5. Rifinire e collaudare i contenuti effettivi, incluse navigazione, resa visiva e persistenza, poi preparare i deploy. Il collaudo funzionale preliminare è già stato svolto con una verifica automatica breve.

## Inventario concordato e materiale da recuperare

I conteggi dei media sono riferiti alle singole prove. Eventuali riutilizzi vanno concordati durante la selezione, evitando di anticipare le soluzioni di altri giochi.

| Zona / prova | Round / elementi | Soglia provvisoria | Domande, media e soluzioni da preparare |
| --- | ---: | ---: | --- |
| **Lo sguardo** — Dupe o originale | 3 | 2/3 | Tre dipinti, tre copie alterate con un dettaglio plausibile ciascuna. Annotare differenza e lato corretto. |
| Dal ritaglio all’opera | 3 | 2/3 | Tre dipinti diversi dai precedenti, ritagli riconoscibili e opere intere per il feedback. Titoli e varianti accettate. |
| Cosa manca nel quadro? | 3 | 2/3 | Tre opere, versioni con dettaglio coperto, quattro opzioni e originali per il feedback. |
| **La galleria** — Opera e museo | 6 | 4/6 | Sei opere, quattro musei (immagini delle destinazioni) e collocazioni verificate. Un museo può contenere più opere o nessuna. |
| Timeline delle opere | 6 | 4/6 | Sei opere con datazioni distinguibili e immagini; soluzione in ordine cronologico, quattro posizioni corrette per vincere. |
| Artisti e movimenti | 6 | 4/6 | Due opere → artista, due opere → movimento, due artisti → movimento. Quattro immagini per le domande sulle opere; quattro opzioni per round. |
| Il cartellino sabotato | 1 schermata, 3 opere | 3/3 | Tre riproduzioni, titolo/autore/museo verificati per ciascuna. Alterare esattamente un titolo, un autore e un museo, uno per opera. Soluzione e correzione per ogni cartellino. |
| **Gli dèi** — Un dio, due nomi | 4 | 3/4 | Quattro ritratti o opere di iconografia riconoscibile, privi di didascalia risolutiva. Nome greco e romano più alias. |
| Gli dèi hanno perso i loro oggetti | 3 | 2/3 | Tre divinità distinte dalle precedenti. Quattro coppie illustrate per quesito, una corretta; almeno un simbolo corretto ricorre in una coppia errata. Due figure per opzione, immagini riutilizzabili. |
| **Le storie** — Il pezzo mancante del mito | 4 | 3/4 | Quattro brevi sequenze narrative con un evento mancante, quattro risposte plausibili e spiegazione. Testuale. |
| Indovina il mito | 3 | 2/3 | Tre miti, tre indizi progressivi ciascuno, risposta aperta con alias, nessuna penalità per la rivelazione. |
| Miti nei dipinti | 3 | 2/3 | Tre riproduzioni artistiche raffiguranti miti, soluzioni e alias per figura o mito riconoscibile. |
| **La biblioteca** — Opere e autori | 4 | 3/4 | Due estratti di poesia per indovinare il titolo, due titoli di poesia/prosa per indovinare l'autore; nomi, titoli, fonti e alias. |
| Completa il passo | 4 | 3/4 | Quattro estratti autentici, lacuna da completare, soluzione, varianti ammesse e fonte. |
| **Il viaggio di Dante** — Geografia e contrappasso | 4 | 3/4 | Due quesiti sulle collocazioni dei personaggi (cerchi, cornici, cieli), due sulle pene. I contenuti già presenti sono autentici e vanno rivisti editorialmente. |
| Dai versi al personaggio | 3 | 2/3 | Un estratto per cantica, risposta aperta con nome e alias. Già presenti Cavalcante, Oderisi e Cacciaguida con riferimenti. |
| Episodi | 3 | 2/3 | Un episodio per cantica, quattro passaggi indipendenti da riordinare secondo il testo. Già presenti scene da Inferno XXII, Purgatorio XXII e Paradiso XXVI. Evitare sequenze risolvibili solo per logica o per marcatori temporali. |
| **Gli enigmi** — Arte e miti in emoji | 4 | 3/4 | Due opere e due miti, combinazioni di emoji, soluzione e alias. |
| Cultura generale | 10 | 7/10 | Due domande visive con quattro opere come opzioni, due aperte da immagine, due sui fenomeni spiegati dai miti, due autonome di arte/mitologia e due letterarie (una aperta, una a scelta multipla). Raccogliere immagini e soluzioni per i quattro quesiti visivi. |

## Partenza concreta: Lo sguardo

Proposta da discutere: scegliere nove opere diverse, tre per gioco, con difficoltà crescente. Per ogni opera registrare titolo, autore, datazione, fonte della riproduzione, stato dei diritti, risposta accettata, eventuale trasformazione richiesta e nome del file. Il gioco Dupe necessita di una modifica localizzata; Ritaglio e Dettaglio richiedono corrispondenza precisa fra regione selezionata/coperta e immagine originale. L'autore deve poter riconoscere e revisionare le trasformazioni prima che diventino definitive.

Le domande e i media sono ancora da scegliere e approvare. Le illustrazioni schematiche attuali servono da riferimento per le meccaniche. Per Dante, consultare anche i riferimenti ai canti in [PASSAGGIO_ARTE_MITO.md](PASSAGGIO_ARTE_MITO.md).

## Prompt per riprendere nella prossima chat

> Continuiamo sul branch `codex/arte-mito-giochi` del progetto La Mostra delle Ombre Illuminate. Leggi `AGENTS.md`, `README.md`, `docs/README.md`, `docs/STATO_PROGETTO.md`, `docs/PASSAGGIO_ARTE_MITO.md` e questo documento. La struttura di Arte, Mitologia e Letteratura è concordata e il collaudo automatico preliminare è superato. Ora definiamo insieme, zona per zona, domande, soluzioni e media da recuperare. Partiamo da Lo sguardo. Proponi opere e difficoltà, discutiamole prima di considerarle definitive; prepara poi una lista di asset e di trasformazioni. Il design, l'economia, la narrazione e le rifiniture sono la fase successiva. Mantieni gli ID esistenti e la configurazione concordata, salvo nuove decisioni esplicite.
