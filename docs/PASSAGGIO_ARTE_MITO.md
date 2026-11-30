# Arte e Mitologia — prototipo

La stanza contiene dodici giochi collegati, con dati e media provvisori. Il riepilogo delle scelte e le interazioni complete devono ancora essere collaudati nel browser. Nessuna migrazione dei risultati di test è prevista.

## Identificativi

La porta dell'hub usa già `arte-mito-letteratura`: mantenerlo. Gli ID in tabella identificano i gruppi di scoring stabili; le prove attuali hanno gli ID indicati.

| Zona | Prove (ID proposto — titolo) |
| --- | --- |
| `lo-sguardo` | `am-dupe` — Dupe o originale; `am-ritaglio` — Dal ritaglio all’opera; `am-dettaglio` — Cosa manca nel quadro? |
| `la-galleria` | `am-musei` — Opera e museo; `am-timeline` — Timeline delle opere; `am-artisti` — Artisti e movimenti |
| `gli-dei` | `am-divinita` — Nomi greci e romani; `am-pezzo-mito` — Il pezzo mancante del mito |
| `le-storie` | `am-indovina-mito` — Indovina il mito; `am-miti-dipinti` — Miti nei dipinti |
| `gli-enigmi` | `am-emoji` — Arte e miti in emoji; `am-cultura` — Cultura generale |

## Media locali

In `public/arte-mito/prototipo/` ciascuno dei prefissi `sole`, `luna`, `vaso`, `nave` ha quattro SVG: `-intero` (originale), `-dupe` (variante), `-ritaglio` e `-coperto`. Tutti usano coordinate della stessa scena 400×300; il ritaglio mostra esattamente il rettangolo x=255, y=70, larghezza=90, altezza=90; la copertura usa lo stesso rettangolo. Le varianti sostituiscono il dettaglio, senza cambiare scala o sfondo.

| Round | Originale → variante | Posizione originale proposta |
| --- | --- | --- |
| sole | disco → stella | A |
| luna | disco → stella | B |
| vaso | fiore → foglia | A |
| nave | bandiera → sole | B |

Il titolo del file identifica la corrispondenza tra intero, variante, ritaglio e copertura. Per galleria e timeline sono disponibili `opera-01.svg` … `opera-06.svg`; per musei `museo-01.svg` … `museo-04.svg`; per artisti e movimenti `artista-01.svg` … `artista-06.svg`; per divinità `divinita-01.svg` … `divinita-06.svg`; per miti nei dipinti `mito-01.svg` … `mito-03.svg`. I sei file opera possono essere riutilizzati nelle domande visive di cultura generale. Le etichette sono parte delle illustrazioni: rimuoverle o sostituirle quando rivelano una risposta. I titoli schematici non sono ancora alias o dati di gioco. `mappa.svg` è lo sfondo e mappa della sala.

## Integrazione e compatibilità

- `src/data/categories/arte-mito-letteratura.json` e `index.js` definiscono categoria, zone, personaggi, mappa e dodici gruppi di peso 1, soglia 8/12. Le prove usano i giochi e le soglie configurate nel catalogo; assegnano zero crediti. `PlayPage.jsx` e `ChallengeCompleted.jsx` distinguono conclusione e premio provvisori.
- `src/pages/ShadowHallPage.jsx` rivela la porta dopo una conclusione registrata di cura-corpo, anche precedente. Lo sblocco usa la conferma esistente a costo provvisorio zero. Non viene introdotto un nuovo bridge, per non alterare le sessioni già concluse delle altre sale.
- Riusare normalizzazione delle risposte aperte, registro, valutatori e template esistenti; consultare `src/lib/challengeData.js`, `src/lib/challengeRewards.js`, `src/hooks/useChallengeSession.js` e la guida. Aggiornare contratti, normalizzazione, draft, valutazione e renderer se serve un tipo nuovo. Confermare che ripresa, premi e invio siano idempotenti.
- Giochi a round: modifica fino a Conferma, esito e Continua; invio unico: correzione solo dopo l'invio completo. Alias per ogni risposta aperta. Soglie: 3/4, 4/6, 2/3, 6/8.
- Dupe: 4 A/B con zoom su entrambe. Ritaglio: 4 aperte con alias titolo. Dettaglio: 4 con 4 opzioni. Musei: 6 opere, 4 musei, assegnazioni libere multiple o vuote, distribuzione provvisoria 3–0–2–1, invio unico. Timeline: 6 date distinte, riordino anche touch, un punto per posizione. Artisti: 6 round in tre coppie opera→artista, opera→movimento, artista→movimento. Divinità: 6 greco→romano, aperte, invio unico. Pezzo mito: 4 scelte multiple a quattro opzioni. Indovina mito: 4 aperte con fino a 3 indizi senza penalità. Dipinti: 3, alias figura o mito. Emoji: 4, due opere e due miti, tutte visibili insieme e consegna esplicita. Cultura: 8, ripartite in 2 selezioni fra quattro immagini, 2 aperte da quadro, 2 scelte sul fenomeno spiegato da un mito, 1 aperta arte e 1 scelta mitologia.
- Nessun servizio remoto o email va configurato per il collaudo; usare RPC e dati sintetici. Verificare ingresso, attraversamento, conclusione, refresh/ripresa e mobile, oltre a build, lint e suite Node.

## Inventario schematico e collaudo

| File nella cartella `public/arte-mito/prototipo/` | Uso previsto |
| --- | --- |
| `opera-01.svg` … `opera-06.svg` | Sei opere distinte per musei, timeline e artisti; riutilizzabili come opzioni delle domande visive |
| `museo-01.svg` … `museo-04.svg` | Quattro destinazioni per Opera e museo |
| `artista-01.svg` … `artista-06.svg` | Sei ritratti schematici per Artisti e movimenti |
| `divinita-01.svg` … `divinita-06.svg` | Sei schede divinità greche |
| `mito-01.svg` … `mito-03.svg` | Tre scene identificate per Miti nei dipinti |
| `mappa.svg` | Sfondo e mappa della galleria provvisoria |

Le immagini sono prototipi schematici; date, attribuzioni e associazioni museali sono dati provvisori. Gli SVG di cultura generale illustrano schematicamente i titoli delle opere e non riproducono gli originali. I ritratti delle divinità mostrano solo il nome greco.

Il precedente collaudo dei segnaposto in Chromium usava intercettazione locale delle RPC e un profilo sintetico con 30 tentativi e 30 vite per attraversare le dodici tappe in una sessione. Nel gioco i normali limiti giornalieri restano attivi. Dopo refresh può essere necessario scegliere la zona successiva dalla mappa. Quel collaudo non verifica i nuovi giochi né la persistenza remota.
