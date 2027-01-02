# Il filo di Arianna · Cnosso alla luce della fiaccola

**Direzione approvata · integrazione diretta nel gioco.** Base `codex/arte-regia` a `e65d62b`. [Osservazioni 22 e 23](../correzioni_arte-mito.md) · [Piano della sala](PIANO_REVISIONE_ARTE_MITO.md) · [Regole](CONTENUTI_ARTE_MITO.md#il-filo-di-arianna).

## Quattro studi per una stessa scena

Studi generati con ImageGen a partire dal [Minotauro del progetto](../public/arte-mito/le-storie/filo/minotauro.webp). I PNG sono riferimenti in docs. Evitare di servirli al gioco. L'originale resta la misura per colore, profondità e luce.

| Studio | Cosa conservare | Cosa cambiare |
| --- | --- | --- |
| [Cnosso](media/arianna-studi/cnosso.png) | La città lontana, il blu della notte, il fuoco che lascia intuire la distanza dal centro | All'ingresso mostrare solo il gomitolo e una sagoma. Per il finale disegnare il percorso effettivo del giocatore sulla geometria reale. Questa veduta inventa corridoi. |
| [Incrocio](media/arianna-studi/incrocio.png) | Vista alta fissa, capi del filo leggibili, bronzi piccoli a sud ed est | Il ramo ovest contiene anche il medaglione del primo bivio. Mantenerlo in penombra se già scoperto. Separare luce, filo e simboli dal pavimento. |
| [Telefono](media/arianna-studi/telefono.png) | Domanda nel buio, comandi ai margini, profondità del muro | Conservare gli assi reali durante il movimento. Usare il taglio obliquo per l'ispezione. Rendere testo e comandi accessibili e separati dall'immagine. |
| [Bronzi](media/arianna-studi/bronzi.png) | Rilievo caldo su fondo ossidato, bordo sottile, luce radente | Ridurre la brillantezza in mappa. Il tempio da solo identifica male Atene. Aggiungere il profilo della rocca. Pegaso appartiene a Perseo, anche se compare nell'immagine del Minotauro. |

**Idea per il ritorno.** Al centro cala la luce. Per un istante rimane la traccia rossa dell'andata. Poi si riaccendono le vie percorribili. Il filo conserva memoria della strada già fatta, senza promettere che si possa ripassare sulle stesse celle. Garantire contrasto e versione senza movimento.

## Ciò che esiste già

[Catalogo](../src/data/categories/arte-mito-letteratura.json) · [Regole JS](../src/lib/ariadneMaze.js) · [Componente](../src/components/challenges/templates/AriadneMazeChallenge.jsx) · [Test](../tests/arteMitoGames.test.mjs).

| Round | Griglia | Passaggi | Medaglioni | Percorsi completi | Meta |
| --- | --- | ---: | ---: | ---: | --- |
| Orfeo | 5×5 | 27 | 6 | 8 | 22 |
| Perseo | 6×6 | 39 | 6 | 8 | 23 |
| Teseo | 7×7 | 52 | 8 | 16 | 66 |

Conteggio in profondità da 0 con mazeNeighbors, canStepInMaze e isMazeComplete. I tre round usano 20 posizioni. Prima di rifare i 23 bronzi esistenti verificare i riferimenti effettivi. Conservare f1–f3 e pareti come guide geometriche, pavimento, luce e filo come termine di confronto. La decina della cella indica x e l'unità indica y, anche su griglie più piccole di dieci.

Ogni round vale un punto per la sequenza interamente corretta. Soglia 2/3. Mantenere tutte le domande consultabili, quella corrente in primo piano. Nessun timer, incrocio o segnale di esattezza prima della conferma. Anche le strade sbagliate devono arrivare alla meta. Riavvolgere toglie nodi, conserva la memoria delle celle esplorate.

Conservare am-pezzo-mito, ID dei round e bozza con multiRoundAnswers, mazeExploredCells, mazeEncounterSeen, lockedRounds e roundCursor. Camera, ispezione e fotogrammi restano locali. Provare ripresa dopo un passo, dopo il Minotauro e dopo la conferma. Un percorso corrotto si ferma all'ultimo passo valido. Verificare anche la persistenza remota in ambiente di prova.

## Primo esperimento dopo l'approvazione

1. Ricavare i muri dal grafo. Partire da 0 e scegliere 1 oppure 10 (tributo). Arrivare a 11. Da 10 il filo entra da nord, come nello studio. Da 1 entra da ovest. Lasciare visibili i passaggi reali anche verso il bivio precedente.
2. A 11 ispezionare 12 a sud (compasso) e 21 a est (caduceo). Il nome appare al tocco, al focus o al passaggio del mouse. Una seconda azione esplicita annoda. Stesso trattamento visivo per entrambe le scelte. Al primo contatto mostrare «Tocca un medaglione per osservarlo».
3. Provare ad annodare, sciogliere, cambiare strada e allargare la vista senza perdere la posizione. Accettare tocco e tastiera prima del trascinamento. Non quantizzare il disegno del filo in segmenti rigidi.
4. Su 360 px verificare bersagli da almeno 44 px, contrasto, domanda lunga e assenza di sovrapposizioni. Chi prova deve riuscire a cambiare risposta senza istruzioni esterne. Confrontare con desktop e movimento ridotto.
5. Misurare prima di estendere. Obiettivi iniziali da validare sul telefono di prova: massimo 2 MB di grafica trasferita per il primo tratto, almeno 30 fps durante lo spostamento, nessuna chiamata aggiuntiva per camera o animazioni. Registrare separatamente richieste della bozza, memoria decodificata e audio. Ridurre prima particelle e ombre.

## Stato della produzione

Il proprietario ha scelto di provare il gioco a fine lavoro. Il bivio è una verifica interna. Nessun prototipo separato. La veduta segue la fiaccola e torna alla mappa con Veduta. Il trascinamento avanza di un passo o riavvolge. Sul bronzo apre una finestra di ispezione come il tocco. Tastiera con frecce e Backspace sulla mappa. Il riepilogo è consultabile durante ogni round.

- [Scena](../src/components/challenges/templates/AriadneBoard.jsx) e [bronzi](../src/components/challenges/templates/AriadneBronze.jsx). La muratura deriva dai passaggi esistenti, con la stessa pietra per le pareti e tre pavimenti distinti. Il fondale panoramico è un epilogo illustrativo, separato dalla mappa reale.
- Materiali generati con ImageGen a partire dagli studi approvati e compressi in WebP in public/arte-mito/le-storie/filo. ade, marmo e lastre distinguono i pavimenti. Le pareti usano ritagli di pietra. segni contiene i simboli 1–16, sigilli i simboli 17–23. I nomi del catalogo restano compatibili. La grafica di Orfeo pesa circa 1,13 MiB. Le immagini di Euridice e Medusa compaiono solo dopo la conferma. Il Minotauro originale e cnosso si caricano solo all'incontro e alla fine.
- [Musica](../src/lib/artRoomSoundtrack.js). Originale strumentale generato con Sound per il progetto, lira e pause. Esportazione filo.mp3 a 112 kbps, 75 s con dissolvenze più 12 s di pausa. Perseo e Teseo hanno due temi originali Sound distinti da 68 s con 9 s di pausa, a 96 kbps. Volume 0,125 e pausa durante il dialogo del Minotauro per il respiro preesistente. Il suono del nodo parte alla scelta e segue le preferenze della sala. Rispetta il comando musica della sala.
- [Test esaustivi](../tests/ariadneRoutes.test.mjs). I 32 percorsi completi ammettono una sola soluzione per mito. Verifiche del componente in Chromium a 360 e 1280 px con bozza React locale. Provati ispezione, annullamento, trascinamento, cambio vista, riavvolgimento, incontro e conferma dei tre round.

## Collaudo della rifinitura

Un nodo spegne il bronzo alternativo della stessa domanda e ne impedisce la selezione. Sciogliendo il nodo si riattiva la coppia. L’uscita rimane murata fino all’ultimo nodo, anche in caso di risposta errata.

Il test del componente in Chromium a 360 px mantiene le animazioni, quello a 1280 px usa movimento ridotto. Il filo segue il puntatore lungo i passaggi validi e si ferma sul bronzo. Verificati tutti e tre gli epiloghi, il caricamento differito dei materiali e la chiusura dell'incontro. Il test della sessione ripristina una bozza serializzata con due round confermati e la cella 33 di Teseo, controllando anche la pausa audio. Nessuna chiamata di rete aggiunta al movimento del puntatore.

Da verificare su telefono fisico la fluidità, l'ascolto prolungato e la ripresa remota da Supabase. Il test di sessione usa dati locali.
