# Arte, Mitologia e Letteratura — prototipo

La stanza contiene 18 sottogiochi giocabili in 7 zone. Il Taccuino di Dante riunisce Episodi e Personaggi in un solo gruppo di punteggio. Il totale è di 17 prove a pari peso, con soglia 12/17. Dati e media sono provvisori.

## Identificativi

La porta dell'hub usa già `arte-mito-letteratura`: mantenerlo. Gli ID in tabella identificano le prove. Il gruppo di punteggio `am-dante` comprende anche `am-dante-personaggi`.

| Zona | Prove e ID |
| --- | --- |
| `lo-sguardo` | `am-dupe` — Dupe o originale; `am-ritaglio` — Dal ritaglio all’opera; `am-dettaglio` — Cosa manca nel quadro? |
| `la-galleria` | `am-musei` — Opera e museo; `am-timeline` — Timeline delle opere; `am-artisti` — Artisti e movimenti, `am-cartellino` — Il cartellino sabotato |
| `gli-dei` | `am-divinita` — Un dio, due nomi, `am-simboli-dei` — Gli dèi hanno perso i loro oggetti, `am-pezzo-mito` — Il pezzo mancante del mito |
| `le-storie` | `am-indovina-mito` — Indovina il mito; `am-miti-dipinti` — Miti nei dipinti |
| `gli-enigmi` | `am-emoji` — Arte e miti in emoji, `am-cultura` — Cultura generale |
| `la-biblioteca` | `am-opere-autori` — Opere e autori, `am-completa-testo` — Completa il passo |
| `il-viaggio-di-dante` | `am-dante` — Episodi, `am-dante-personaggi` — Personaggi. Struttura della Commedia in progettazione. |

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

- `src/data/categories/arte-mito-letteratura.json` e `index.js` definiscono categoria, zone, personaggi, mappa e diciassette gruppi di peso 1, soglia 12/17. Le prove usano i giochi e le soglie configurate nel catalogo; assegnano zero crediti. `PlayPage.jsx` e `ChallengeCompleted.jsx` distinguono conclusione e premio provvisori.
- `src/pages/ShadowHallPage.jsx` rivela la porta dopo una conclusione registrata di cura-corpo, anche precedente. Lo sblocco usa la conferma esistente a costo provvisorio zero. Non viene introdotto un nuovo bridge, per non alterare le sessioni già concluse delle altre sale.
- Riusare normalizzazione delle risposte aperte, registro, valutatori e template esistenti; consultare `src/lib/challengeData.js`, `src/lib/challengeRewards.js`, `src/hooks/useChallengeSession.js` e la guida. Aggiornare contratti, normalizzazione, draft, valutazione e renderer se serve un tipo nuovo. Confermare che ripresa, premi e invio siano idempotenti.
- Giochi a round: modifica fino a Conferma, esito e Continua; invio unico: correzione solo dopo l'invio completo. Alias per ogni risposta aperta. Soglie per gioco 3/4, 4/6, 2/3 e 7/10, secondo il catalogo.
- Dupe: 4 A/B con zoom su entrambe. Ritaglio: 4 aperte con alias titolo. Dettaglio: 4 con 4 opzioni. Musei: 6 opere, 4 musei, assegnazioni libere multiple o vuote, distribuzione provvisoria 3–0–2–1, invio unico. Timeline: 6 date distinte, riordino anche touch, un punto per posizione. Artisti: 6 round in tre coppie opera→artista, opera→movimento, artista→movimento. Pezzo mito: 4 scelte multiple a quattro opzioni. Indovina mito: 4 aperte con fino a 3 indizi senza penalità. Dipinti: 3, alias figura o mito. Emoji: 4, due opere e due miti, tutte visibili insieme e consegna esplicita. Cultura ha 10 domande. Alle due selezioni visive, alle due aperte da quadro, alle due sul fenomeno spiegato da un mito e alle due autonome di arte e mitologia si aggiungono una risposta aperta e una scelta multipla di letteratura.
- Nessun servizio remoto o email va configurato per il collaudo; usare RPC e dati sintetici. Verificare ingresso, attraversamento, conclusione, refresh/ripresa e mobile, oltre a build, lint e suite Node.

## La biblioteca

| Gioco | Interazione | Soglia |
| --- | --- | --- |
| Opere e autori | Sei risposte aperte. Tre estratti chiedono il titolo della poesia. Tre titoli di poesia o prosa chiedono l’autore e mostrano soltanto il nome dell’opera. Il feedback mostra titolo e autore. | 4/6 |
| Completa il passo | Quattro risposte aperte. Nel testo del round, `____` indica la parte da completare. Dopo la conferma il gioco inserisce `solutionLabel` nel testo, evidenzia le parole e mostra la fonte in `explanation`. | 3/4 |
| Cultura generale | Dieci round. Le due domande di letteratura sono una aperta e una con quattro opzioni. | 7/10 |

In Completa il passo, `acceptedAnswers` contiene le varianti ammesse. Il confronto ignora maiuscole, accenti, punteggiatura e spazi ripetuti. Mantiene l’ordine delle parole, compresi articoli e preposizioni. Le prove letterarie sono testuali. I titoli, le attribuzioni, gli estratti e gli schemi del taccuino sono esempi fittizi.

Se Opere e autori confluirà in Cultura generale, una domanda sul titolo e una sull’autore possono occupare i due posti letterari già previsti.

## Divinità e cartellini

| Prova | Interazione | Soglia |
| --- | --- | --- |
| Un dio, due nomi | Quattro ritratti privi di didascalia. Ogni round ha un campo per il nome greco e uno per il romano. La coppia vale un punto se entrambi i campi sono corretti. Il feedback dettaglia l’esito di ciascun campo. | 3/4 |
| Gli dèi hanno perso i loro oggetti | Tre divinità con nome in chiaro. In ogni round si scelgono due simboli fra cinque carte illustrate. Si può deselezionare una carta prima di sostituirla. La coppia corretta vale un punto in qualsiasi ordine. | 2/3 |
| Il cartellino sabotato | Quattro opere con una nota d’inventario e tre campi selezionabili. Si indica l’unico errore fra titolo, autore e museo. La conferma mostra il campo corretto. | 3/4 |

Le due prove di iconografia usano sette divinità distinte. Nel catalogo gli alias dei due nomi sono in `answerFields`. Gli ID dei due simboli corretti sono in `correctChoiceIds`. Illustrazioni, abbinamenti e cartellini servono a collaudare la meccanica prima della selezione editoriale.

## Il viaggio di Dante

Episodi e Personaggi sono due sottogiochi navigabili con tre round ciascuno, uno per cantica. Ognuno richiede 2/3 e la stanza assegna al taccuino una sola prova superata quando entrambi raggiungono la propria soglia. Il gruppo usa un unico tentativo e perde al massimo una vita, alla conclusione di entrambi.

**Struttura della Commedia** è indicato nella zona come terzo sottogioco in progettazione. I sei round giocabili sono quelli di Episodi e Personaggi. Vero/Falso, intruso e prova a tempo restano opzioni per la fase editoriale.

## Inventario schematico e collaudo

| File nella cartella `public/arte-mito/prototipo/` | Uso previsto |
| --- | --- |
| `opera-01.svg` … `opera-06.svg` | Sei opere distinte per musei, timeline e artisti; riutilizzabili come opzioni delle domande visive |
| `museo-01.svg` … `museo-04.svg` | Quattro destinazioni per Opera e museo |
| `artista-01.svg` … `artista-06.svg` | Sei ritratti schematici per Artisti e movimenti |
| `ritratto-divinita-01.svg` … `ritratto-divinita-04.svg` | Quattro ritratti con attributi illustrati e senza nomi |
| `simbolo-*.svg` | Carte illustrate per le tre selezioni doppie |
| `scena-icarus.svg`, `scena-teseo.svg`, `scena-persefone.svg` | Scene provvisorie per Miti nei dipinti |
| `mappa.svg` | Sfondo e mappa della galleria provvisoria |

Le immagini sono prototipi schematici; date, attribuzioni e associazioni museali sono dati provvisori. Gli SVG di cultura generale illustrano schematicamente i titoli delle opere e non riproducono gli originali.

Il collaudo del ramo letterario usa profili sintetici e RPC simulate. I profili di prova partono da 30 tentativi e 30 vite. Le conferme dei round e i risultati di Arte, Mitologia e Letteratura passano dal salvataggio immediato, anche quando si apre l’introduzione successiva. Le modifiche a una risposta in corso seguono il salvataggio ritardato del profilo.

**Verifica della revisione precedente della Biblioteca.** Chromium a 1366×768 e 390×844 con undici risultati già presenti nel profilo sintetico. In entrambi i percorsi sono stati giocati tutti i round di Cultura generale e dei tre giochi letterari. Verificati mappa a sei zone, titoli senza estratto nei round sull’autore, parole ricostruite evidenziate, risposte corrette ed errate, ricaricamento di un Vero/Falso confermato, conclusione esatta a 10/15 e riapertura di un unico archivio. Il saldo è rimasto a 50 crediti. Build, lint e 40 test Node superati. Resta il warning sulla dimensione del bundle.

**Verifica della mappa a sette zone.** In Chromium a 1366×768 e 390×844, con tredici risultati iniziali simulati, sono stati giocati tutti i round di Cartellino sabotato, Un dio, due nomi, Gli dèi hanno perso i loro oggetti, Episodi e Personaggi. Verificati correzione separata dei nomi, limite di due simboli e sostituzione della selezione, ripresa dopo refresh in entrambi i giochi sugli dèi, conclusione a 12/17, quattro tentativi per cinque sottogiochi, saldo invariato e riapertura di un unico archivio. Build, lint e 40 test Node superati. Resta il warning sulla dimensione del bundle.
