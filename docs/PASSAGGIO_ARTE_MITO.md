# Arte, Mitologia e Letteratura — prototipo

Questa scheda conserva le regole del prototipo da 20 giochi. Il catalogo attivo di fase 2 e le verifiche sono nello [stato del progetto](STATO_PROGETTO.md#arte-mitologia-e-letteratura--giochi-di-fase-2).

La stanza contiene 20 giochi giocabili in 7 zone, tutti a punteggio indipendente e di pari peso, con soglia 15/20. Le storie include Le cronache di Omero. Dante comprende Geografia e contrappasso, Dai versi al personaggio ed Episodi, in quest'ordine. Gli enigmi, con Cultura generale, chiude il percorso. Dati e media sono ancora in revisione; le domande di Dante si basano sul testo della Commedia.

## Identificativi

La porta dell'hub usa già `arte-mito-letteratura`: mantenerlo. Gli ID in tabella identificano le prove e i rispettivi gruppi di punteggio.

| Zona | Prove e ID |
| --- | --- |
| `lo-sguardo` | `am-dupe` — Dupe o originale; `am-ritaglio` — Dal ritaglio all’opera; `am-dettaglio` — Cosa manca nel quadro? |
| `la-galleria` | `am-musei` — Opera e museo; `am-timeline` — Timeline delle opere; `am-artisti` — Artisti e movimenti, `am-cartellino` — Il cartellino sabotato |
| `gli-dei` | `am-divinita` — Un dio, due nomi, `am-simboli-dei` — Gli dèi hanno perso i loro oggetti |
| `le-storie` | `am-pezzo-mito` — Il pezzo mancante del mito; `am-indovina-mito` — Indovina il mito; `am-miti-dipinti` — Miti nei dipinti; `am-omero` — Le cronache di Omero |
| `la-biblioteca` | `am-opere-autori` — Opere e autori, `am-completa-testo` — Completa il passo |
| `il-viaggio-di-dante` | `am-dante-geografia` — Geografia e contrappasso; `am-dante-personaggi` — Dai versi al personaggio; `am-dante` — Episodi |
| `gli-enigmi` | `am-emoji` — Arte e miti in emoji, `am-cultura` — Cultura generale |

## Media locali

In `public/arte-mito/prototipo/` ciascuno dei prefissi `sole`, `luna`, `vaso`, `nave` ha quattro SVG: `-intero` (originale), `-dupe` (variante), `-ritaglio` e `-coperto`. Tutti usano coordinate della stessa scena 400×300; il ritaglio mostra esattamente il rettangolo x=255, y=70, larghezza=90, altezza=90; la copertura usa lo stesso rettangolo. Le varianti sostituiscono il dettaglio, senza cambiare scala o sfondo.

| Round | Originale → variante | Posizione originale proposta |
| --- | --- | --- |
| sole | disco → stella | A |
| luna | disco → stella | B |
| vaso | fiore → foglia | A |
| nave | bandiera → sole | B |

Il titolo del file identifica la corrispondenza tra intero, variante, ritaglio e copertura. Per galleria e timeline sono disponibili `opera-01.svg` … `opera-06.svg`; per musei `museo-01.svg` … `museo-04.svg`; per artisti e movimenti `artista-01.svg` … `artista-06.svg`; per divinità `ritratto-divinita-01.svg` … `ritratto-divinita-04.svg` e `simbolo-*.svg`; per Miti nei dipinti `scena-icarus.svg`, `scena-teseo.svg` e `scena-persefone.svg`. I sei file opera possono essere riutilizzati nelle domande visive di cultura generale. Le etichette sono parte delle illustrazioni: rimuoverle o sostituirle quando rivelano una risposta. I titoli schematici non sono ancora alias o dati di gioco. `mappa.svg` è lo sfondo e mappa della sala.

## Integrazione e compatibilità

- `src/data/categories/arte-mito-letteratura.json` e `index.js` definiscono categoria, zone, personaggi, mappa e venti gruppi di peso 1, soglia 15/20. Le prove usano i giochi e le soglie configurate nel catalogo; assegnano zero crediti. `PlayPage.jsx` e `ChallengeCompleted.jsx` distinguono conclusione e premio provvisori.
- `src/pages/ShadowHallPage.jsx` rivela la porta dopo una conclusione registrata di cura-corpo, anche precedente. Lo sblocco usa la conferma esistente a costo provvisorio zero. Non viene introdotto un nuovo bridge, per non alterare le sessioni già concluse delle altre sale.
- Riusare normalizzazione delle risposte aperte, registro, valutatori e template esistenti; consultare `src/lib/challengeData.js`, `src/lib/challengeRewards.js`, `src/hooks/useChallengeSession.js` e la guida. Aggiornare contratti, normalizzazione, draft, valutazione e renderer se serve un tipo nuovo. Confermare che ripresa, premi e invio siano idempotenti.
- Giochi a round: modifica fino a Conferma, esito e Continua; invio unico: correzione solo dopo l'invio completo. Alias per ogni risposta aperta. Soglie per gioco 3/4, 4/6, 2/3 e 7/10, secondo il catalogo.
- Dupe: 3 A/B con zoom su entrambe. Ritaglio: 3 aperte con alias titolo. Dettaglio: 3 con 4 opzioni. Per tutti soglia 2/3. Musei: 6 opere, 4 musei, assegnazioni libere multiple o vuote, distribuzione provvisoria 3–0–2–1, invio unico. Timeline: 6 date distinte, riordino anche touch, un punto per posizione. Artisti: 6 round in tre coppie opera→artista, opera→movimento, artista→movimento. Pezzo mito: 4 scelte multiple a quattro opzioni. Indovina mito: 3 aperte con fino a 3 indizi senza penalità, soglia 2/3. Dipinti: 3, alias figura o mito. Emoji: 4 round sequenziali, due opere e due miti, con consegna esplicita. Cultura ha 10 domande. Alle due selezioni visive, alle due aperte da quadro, alle due sul fenomeno spiegato da un mito e alle due autonome di arte e mitologia si aggiungono una risposta aperta e una scelta multipla di letteratura.
- Nessun servizio remoto o email va configurato per il collaudo; usare RPC e dati sintetici. Verificare ingresso, attraversamento, conclusione, refresh/ripresa e mobile, oltre a build, lint e suite Node.

## La biblioteca

| Gioco | Interazione | Soglia |
| --- | --- | --- |
| Opere e autori | Quattro risposte aperte. Due estratti chiedono il titolo della poesia. Due titoli di poesia o prosa chiedono l’autore e mostrano soltanto il nome dell’opera. Il feedback mostra titolo e autore. | 3/4 |
| Completa il passo | Quattro risposte aperte. Nel testo del round, `____` indica la parte da completare. Dopo la conferma il gioco inserisce `solutionLabel` nel testo, evidenzia le parole e mostra la fonte in `explanation`. | 3/4 |
| Cultura generale | Dieci round. Le due domande di letteratura sono una aperta e una con quattro opzioni. | 7/10 |

In Completa il passo, `acceptedAnswers` contiene le varianti ammesse. Il confronto ignora maiuscole, accenti, punteggiatura e spazi ripetuti. Mantiene l’ordine delle parole, compresi articoli e preposizioni. Le prove letterarie sono testuali. I titoli, le attribuzioni e gli estratti della Biblioteca sono esempi fittizi.

Opere e autori resta un gioco unico nella Biblioteca; Cultura generale ed Emoji chiudono il percorso insieme.

## Divinità e cartellini

| Prova | Interazione | Soglia |
| --- | --- | --- |
| Un dio, due nomi | Quattro ritratti privi di didascalia. Ogni round ha un campo per il nome greco e uno per il romano. La coppia vale un punto se entrambi i campi sono corretti. Il feedback dettaglia l’esito di ciascun campo. | 3/4 |
| Gli dèi hanno perso i loro oggetti | Tre divinità con nome in chiaro. In ogni round quattro opzioni, ognuna composta da due simboli illustrati. Alcuni simboli ricorrono in più coppie; si sceglie una sola opzione. | 2/3 |
| Il cartellino sabotato | Tre opere nella stessa schermata. Ogni cartellino ha un solo errore; complessivamente un titolo, un autore e un museo. Si seleziona il campo alterato per ogni opera e si conferma tutto insieme. | 3/3 |

Le due prove di iconografia usano sette divinità distinte. Nel catalogo gli alias dei due nomi sono in `answerFields`. Nei simboli, `correctChoiceId` identifica la coppia esatta; `choices[].assets` include entrambe le immagini. Il cartellino usa `simultaneousRounds`, con una sola selezione per opera e una sola conferma finale. Illustrazioni, abbinamenti e cartellini servono a collaudare la meccanica prima della selezione editoriale.

## Le cronache di Omero

La prova `am-omero` chiude Le storie e ha quattro round, con soglia 3/4. Il primo classifica sei personaggi fra Achei e Troiani (5/6); i due successivi riguardano l'ira di Achille e l'intervento divino contro Patroclo; l'ultimo riordina quattro incontri di Ulisse. Il round `classification` usa `answerFields` per i personaggi e `choices` per gli schieramenti; ciascun campo contiene gli ID ammessi in `acceptedAnswers`, con `minimumCorrectFields` a 5. Tutti i campi devono essere selezionati prima della conferma e la sequenza di ID viene salvata in `multiRoundAnswers` e `lockedRounds` come gli altri round. Il riordino riprende la modalità già usata da Dante.

Fonti per i contenuti: [Iliade I](https://www.theoi.com/Text/HomerIliad1.html), [Iliade XVI](https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0012.tlg001.pope1720watson1857-eng2/book%3A16/), [Odissea X](https://www.theoi.com/Text/HomerOdyssey10.html) e [Odissea XII](https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0012.tlg002.pope1726watson1858-eng2/book%3A12/).

## Il viaggio di Dante

| Gioco | Interazione | Soglia |
| --- | --- | --- |
| Geografia e contrappasso | Quattro round a scelta multipla. Due round associano coppie di personaggi a cerchi, cornici e cieli, due associano ciascun personaggio alla propria pena infernale. | 3/4 |
| Dai versi al personaggio | Tre estratti autentici, uno per cantica; risposta aperta con il nome del personaggio che parla. | 2/3 |
| Episodi | Tre round di riordino, uno per cantica. Quattro elementi per round, tutti appartenenti alla stessa scena. Un punto soltanto per la sequenza integralmente corretta. | 2/3 |

I tre giochi hanno ognuno un punteggio e un tentativo indipendenti. Episodi chiude la zona; la successione dei dettagli si basa sulla conoscenza del testo, con passaggi senza marcatori temporali o legami causali espliciti. Le sequenze sono tratte da [Inferno XXII, vv. 55–96](https://it.wikisource.org/wiki/Divina_Commedia/Inferno/Canto_XXII), [Purgatorio XXII, vv. 142–153](https://it.wikisource.org/wiki/Divina_Commedia/Purgatorio/Canto_XXII) e [Paradiso XXVI, vv. 115–142](https://it.wikisource.org/wiki/Divina_Commedia/Paradiso/Canto_XXVI). Gli estratti sono da [Inferno X](https://it.wikisource.org/wiki/Divina_Commedia/Inferno/Canto_X), [Purgatorio XI](https://it.wikisource.org/wiki/Divina_Commedia/Purgatorio/Canto_XI) e [Paradiso XVII](https://it.wikisource.org/wiki/Divina_Commedia/Paradiso/Canto_XVII). I riferimenti ai canti delle altre domande sono riportati nelle soluzioni.

La modalità `ordering` dei round di `multi_round_quiz` usa le voci in `choices` in ordine iniziale mescolato e `correctOrder` per la soluzione. Il draft salva l'ordine degli ID in `multiRoundAnswers[roundId]` e al momento della conferma in `lockedRounds[roundId].answer`. Il riordino riusa `ReorderableList` e conserva le risposte durante la ripresa. Gli ID delle precedenti prove di Dante rimangono validi; i nuovi quesiti hanno ID di round distinti dalle domande fittizie precedenti.

## Inventario schematico e collaudo

| File nella cartella `public/arte-mito/prototipo/` | Uso previsto |
| --- | --- |
| `opera-01.svg` … `opera-06.svg` | Sei opere distinte per musei, timeline e artisti; riutilizzabili come opzioni delle domande visive |
| `museo-01.svg` … `museo-04.svg` | Quattro destinazioni per Opera e museo |
| `artista-01.svg` … `artista-06.svg` | Sei ritratti schematici per Artisti e movimenti |
| `ritratto-divinita-01.svg` … `ritratto-divinita-04.svg` | Quattro ritratti con attributi illustrati e senza nomi |
| `simbolo-*.svg` | Carte illustrate per le tre domande con coppie di simboli |
| `scena-icarus.svg`, `scena-teseo.svg`, `scena-persefone.svg` | Scene provvisorie per Miti nei dipinti |
| `mappa.svg` | Sfondo e mappa della galleria provvisoria |

Le immagini sono prototipi schematici; date, attribuzioni e associazioni museali sono dati provvisori. Gli SVG di cultura generale illustrano schematicamente i titoli delle opere e non riproducono gli originali.

Il collaudo del ramo letterario usa profili sintetici e RPC simulate. I profili di prova partono da 30 tentativi e 30 vite. Le conferme dei round e i risultati di Arte, Mitologia e Letteratura passano dal salvataggio immediato, anche quando si apre l’introduzione successiva. Le modifiche a una risposta in corso seguono il salvataggio ritardato del profilo.

**Verifica della revisione precedente della Biblioteca.** Chromium a 1366×768 e 390×844 con undici risultati già presenti nel profilo sintetico. In entrambi i percorsi sono stati giocati tutti i round di Cultura generale e dei tre giochi letterari. Verificati mappa a sei zone, titoli senza estratto nei round sull’autore, parole ricostruite evidenziate, risposte corrette ed errate, ricaricamento di un Vero/Falso confermato, conclusione esatta a 10/15 e riapertura di un unico archivio. Il saldo è rimasto a 50 crediti. Build, lint e 40 test Node superati. Resta il warning sulla dimensione del bundle.

**Verifica della mappa a sette zone.** In Chromium a 1366×768 e 390×844, con tredici risultati iniziali simulati, sono stati giocati tutti i round di Cartellino sabotato, Un dio, due nomi, Gli dèi hanno perso i loro oggetti, Episodi e Personaggi. Verificati correzione separata dei nomi, limite di due simboli e sostituzione della selezione, ripresa dopo refresh in entrambi i giochi sugli dèi, conclusione a 12/17, quattro tentativi per cinque sottogiochi, saldo invariato e riapertura di un unico archivio. Build, lint e 40 test Node superati. Resta il warning sulla dimensione del bundle.
