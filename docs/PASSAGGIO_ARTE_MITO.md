# Preparazione Arte e Mitologia — 30 novembre 2026

Stato: **infrastruttura provvisoria implementata**. La stanza è accessibile dopo la conclusione di cura-corpo; dodici prove a scelta guidata consentono il percorso. I giochi definitivi non sono implementati. Le scene sono schematiche e non rappresentazioni storicamente attendibili.

## Identificativi

La porta dell'hub usa già `arte-mito-letteratura`: mantenerlo. Gli ID in tabella identificano i gruppi di scoring stabili; i singoli segnaposto hanno gli stessi ID con suffisso `-provvisorio`.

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

- `src/data/categories/arte-mito-letteratura.json` e `index.js` definiscono categoria, zone, personaggi, mappa e dodici gruppi di peso 1, soglia 8/12. Ogni prova è una scelta multipla con risposta indicata e zero crediti. `PlayPage.jsx` e `ChallengeCompleted.jsx` distinguono conclusione e premio provvisori.
- `src/pages/ShadowHallPage.jsx` rivela la porta dopo una conclusione registrata di cura-corpo, anche precedente. Lo sblocco usa la conferma esistente a costo provvisorio zero. Non viene introdotto un nuovo bridge, per non alterare le sessioni già concluse delle altre sale.
- Sessione e progressi sono gestiti da `useChallengeSession` e `usePlayerState`/Supabase, non da localStorage. Non sostituire né reinterpretare risultati già salvati senza una migrazione. **Compatibilità dei risultati dei segnaposto con i giochi definitivi non garantibile**: i risultati hanno ID `-provvisorio` separati dai futuri ID delle prove; lasciare stabili gli ID dei gruppi e sostituire i relativi `challengeIds`. I vecchi risultati non saranno scambiati per quelli delle nuove prove, ma archivio, `prizeWon`, `victoryModalSeen`, riepilogo stanza e sessioni attive restano provvisori. Prima del rilascio definitivo serve una migrazione versionata che conservi o archivi tali dati e inizializzi la nuova sessione senza toccare le altre sale; non riutilizzare i draft a struttura diversa. Non è implementata alcuna migrazione automatica.
- Proposta per i dati futuri: `src/data/arte-mito/rounds.js` o JSON dedicati, con ID immutabili per round, percorsi locali, testo, opzioni e alias; la categoria deve adattarli al contratto dei template effettivamente scelti. Non esiste ancora questo file né un runtime dedicato.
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

Le immagini sono prototipi con testo identificativo; non sono opere storiche e i dati (date, movimenti, associazioni museali e alias) non sono stati scelti. Le etichette delle schede divinità vanno rimosse o adattate quando darebbero la risposta. Per cultura generale sono utilizzabili sei opere esistenti, ma le due selezioni e i due quadri aperti richiedono dati e scelte di round definitivi.

Il collaudo Chromium usa intercettazione locale delle RPC e un profilo sintetico con 30 tentativi e 30 vite per attraversare le dodici tappe in una sessione. Nel gioco i normali limiti giornalieri restano attivi. Dopo refresh può essere necessario scegliere la zona successiva dalla mappa. Il collaudo non certifica backend, persistenza remota o migrazione futura.
