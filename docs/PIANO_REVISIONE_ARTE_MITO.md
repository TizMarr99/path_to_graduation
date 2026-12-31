# Arte, Mitologia e Letteratura — piano per le prossime chat

Questo documento traduce le osservazioni in [correzioni_arte-mito.md](../correzioni_arte-mito.md) in incarichi autonomi. Il file originale resta il riferimento per le intenzioni del proprietario. È un file locale non tracciato, quindi potrebbe non essere presente negli altri worktree. Prima di assegnare un incarico verificare che la chat possa leggerlo oppure riportarle qui i punti interessati.

La prima revisione è integrata nel branch `codex/arte-regia`. Per il comportamento effettivamente implementato leggere la sezione più recente di [Stato progetto](STATO_PROGETTO.md#arte-mitologia-e-letteratura--prima-revisione-visiva-del-30-dicembre-2026). I documenti di progettazione contengono anche decisioni storiche. Verificare sempre codice e dati prima di intervenire.

## Il risultato che cerchiamo

Questa stanza parla di opere, miti e letteratura. Ogni prova dovrebbe avere una presenza riconoscibile e far capire con naturalezza che cosa si può fare. Il giocatore deve ricordare un dipinto osservato, un enigma esplorato o una pagina letta. Le opere devono avere spazio e leggibilità.

La prima revisione ha introdotto un linguaggio caldo. Il proprietario apprezza molto il Cartellino sabotato, il trattamento delle divinità e della poesia. Sono riferimenti per cura e attenzione, non modelli da copiare in ogni gioco. **Attenzione al troppo marrone.** Una stanza coerente può contenere luce, pietra, carta, tessuto, colori dei dipinti e atmosfere diverse. Scegliere colori e materiali in relazione al gioco e all'opera.

Prima di scrivere codice, guardare la schermata reale e individuare il suo elemento principale. Progettare la gerarchia intorno a quell'elemento. Ridurre contenitori, ripetizioni, spazi e testo che non aiutano a giocare. Usare contrasti e dimensioni leggibili. Verificare che scelta, stato, costo e conferma siano chiari anche senza conoscere il funzionamento interno.

**Regola per il Cartellino.** Il proprietario lo considera magnifico. Serve soltanto controllare la centratura visiva del cartellino rispetto all'immagine del quadro. La cornice, la didascalia «Ingrandisci» e le informazioni aggiunte in seconda fase possono alterare il centro del contenitore. Valutare quindi l'allineamento rispetto all'immagine visibile, con opere verticali e orizzontali, su desktop e telefono. Conservare il resto dell'esperienza salvo difetti concreti.

## Come affidare il lavoro

Ogni chat parte dalle istruzioni di `AGENTS.md`, legge `README.md`, `docs/STATO_PROGETTO.md`, l'indice e la sezione di documentazione relativa al proprio gioco. Controlla `git status --short` prima di modificare e non tocca lavoro non committato altrui. Il file originale delle correzioni rimane intatto.

Per il lavoro in parallelo usare un worktree e un branch dedicati, creati dal commit integrato di `codex/arte-regia` più recente al momento della partenza. Controllare `git log` e `git worktree list` prima di creare il worktree. Non partire automaticamente da `main` o dal vecchio `codex/arte-mito-giochi`. Usare una porta libera diversa per ciascun server locale, ad esempio 5181, 5182 e 5183. Le porte sono esempi, non un vincolo. Se si condividono dipendenze tra worktree, non modificarle o reinstallarle mentre altre chat le usano.

Un incarico ha un solo responsabile per i propri file. Se due incarichi richiedono lo stesso componente condiviso, assegnarli in sequenza oppure concordare un'integrazione unica. Non fare merge in autonomia sul branch di regia. Consegnare un commit sul proprio branch, elenco delle modifiche, verifiche e limiti. La regia esamina e integra i branch, risolve eventuali conflitti e fa la verifica complessiva prima del controllo del proprietario.

Per risparmiare tempo e crediti, evitare esplorazioni e collaudi estesi non richiesti. Sono utili una vista desktop e una mobile dei giochi toccati e poche interazioni rappresentative, usando dati locali o simulati quando necessario. Se cambiano regole, salvataggi, punteggi, audio o acquisti, verificare anche la specifica transizione interessata e la ripresa della bozza. Non usare servizi remoti per una semplice verifica locale. La regia esegue build, lint e la suite prescritta da `AGENTS.md` sul risultato integrato. Una chat segnala ciò che ha verificato e può eseguire controlli mirati pertinenti. Una build riuscita non equivale a un collaudo completo.

Preservare ID di sale, sfide e round e rispettare i salvataggi. Se una modifica delle regole rende incompatibili bozze precedenti, affrontare esplicitamente la compatibilità. Gli esiti già salvati non vanno riscritti silenziosamente. Non inventare nuove soglie o costi senza motivo e documentare quelli che cambiano. Le istruzioni e le etichette devono descrivere il comportamento reale.

## Stato dei 31 punti

La tabella distingue l'intervento già effettuato dalla sua approvazione. «Da valutare» significa che il tema ha ricevuto una modifica, ma la qualità o un dettaglio possono richiedere un ulteriore passaggio.

| Punto | Stato e seguito |
| --- | --- |
| 1 | Aperto. Ripensare i ritratti di Virgilio e Minosse, oggi percepiti come artificiali. |
| 2 | Rivisto. Dialoghi più diretti, da valutare nel contesto. |
| 3 | Rivisto. Riepilogo più compatto, da valutare anche con immagini e testi lunghi. |
| 4 | Aperto. Restauro a griglia, trascinamento, pezzi riposizionabili, pezzi usati assenti dalla riserva e più falsi. |
| 5–6 | Integrati. Ragni e suono in loop fino a quando si prosegue, rispettando le impostazioni audio. |
| 7 | Rivisto. La consegna deve seguire il tipo di risposta effettivo, incluso il berretto frigio. |
| 8–9 | Integrati in regia. Lampade attorno al telo, acquisto esplicito, limite di due e tre secondi di osservazione gratuita. Da valutare la riconoscibilità delle sagome. |
| 10–11 | Integrati. Mete nella mappa, raccolta accessibile dopo la prima conquista e mappa scorrevole. |
| 12–13 | Aperti. Manipolazione diretta sul dipinto, linee riconoscibili e interfaccia più ariosa. |
| 14–15 | Aperti. Rivedere domande su Monet e Picasso e la cesta di frutta in Dentro l'opera. |
| 16 | Rivisto. Vista iniziale casuale e calibrata per opera. Cursori, frecce e numeri partono da zero rispetto alla vista di partenza. Da valutare la difficoltà con una prima partita. |
| 17 | Rivisto. Le risposte del Gabinetto sono organizzate per opera, tra figura e seconda risposta. |
| 18 | Rivisto. Zoom, alternative aggiornate e una sola conferma per la scoperta. |
| 19 | Integrato e molto apprezzato. Centratura del cartellino corretta rispetto al quadro, anche nella seconda fase. |
| 20–21 | Integrati. Divinità e legami hanno presentazioni dedicate, da preservare e rifinire se necessario. |
| 22–23 | Aperti e riservati a un lavoro verticale. Arianna e musica richiedono una visione complessiva. |
| 24 | Costo progressivo e simbolo della moneta integrati. Resta da controllare la possibile sovrapposizione del bordo selezionato al pulsante in Indovina il mito e prove simili. |
| 25 | Parzialmente affrontato. Domande e indizi aiutano a riconoscere i personaggi. Valutare se i dipinti e gli indizi siano davvero accessibili a chi non li conosce. |
| 26–27 | Aperti e riservati a un lavoro verticale. Telaio immersivo, immagini e assegnazione direttamente sulla mappa. |
| 28 | Integrato. Le due prove di poesia hanno pagine e campi inseriti nei versi. |
| 29 | Aperto e riservato a un lavoro verticale. Dante richiede una nuova gerarchia della voragine e delle scene. |
| 30 | Integrato. Il Pantheon presenta quattro solidi selezionabili e salva il nome della risposta. |
| 31 | Affrontato. L'aiuto singolo è nella barra inferiore per Cultura generale e Miti nei dipinti. Gli indizi progressivi rimangono nel gioco con il prezzo successivo. Verificare eventuali duplicazioni e chiarezza nelle altre prove. |

## Incarichi consigliati

### A — Restauro e interazioni sul dipinto

Punti 4, 7, 12 e 13. Trattare il restauro come un lavoro su un'opera, con una griglia chiara e una riserva distinta. Permettere trascinamento e riposizionamento, con un'alternativa utilizzabile tramite touch e tastiera. I pezzi già posizionati non rimangono nella riserva. Introdurre più frammenti errati senza rendere ambigua la soluzione e adattare dati e valutazione dove serve. Controllare le bozze esistenti.

Per lanterna e punti valutare la selezione e lo spostamento direttamente sul dipinto. Rendere esplicita la possibilità di tracciare linee attraverso istruzioni brevi e segnali visivi. Conservare l'opera leggibile e ridurre l'affollamento. Verificare che i prompt corrispondano al tipo di risposta.

### B — Ombre rubate

Punti 8 e 9. Il telo e le lampade devono comunicare l'angolazione effettiva. Progettare i comandi come parte della scena, mantenendo visibili costo, acquisto e stato. Dopo due acquisti le altre lampade risultano chiaramente non acquistabili. Il proprietario propone un pulsante o una conferma per evitare acquisti involontari. Portare il tempo complessivo di osservazione a tre secondi e chiarire se e come le riaccensioni interagiscono con il timer. Controllare disponibilità crediti, ripresa e comportamento su touch. Esplicitare le scelte nella consegna.

### C — Gabinetto delle illusioni

Punti 16–18. Studiare le opere e le regole attuali prima di modificare. Una configurazione tutta a zero non deve rendere banale la scoperta. Offrire regolazioni precise con input numerici e frecce o comandi equivalenti, senza perdere i cursori se utili. Uniformare la presentazione dei round, rendere chiaro il rapporto tra regolazione e punteggio, consentire l'ingrandimento dell'immagine e scrivere domande e alternative meno deducibili.

Il proprietario contesta il secondo tentativo. Rimuoverlo o riprogettare il flusso per una sola decisione chiara, verificando punteggio e bozze già salvate. Rendere le risposte passate leggibili per opera, senza lunghi blocchi di testo. Il risultato deve mantenere il piacere della scoperta, anche dopo aver chiarito cosa cercare.

### D — Galleria, contenuti e rifiniture

Punti 14, 15, 19, 24 e 25. Rivedere le opzioni di Picasso e valutare una domanda su Monet più interessante. Per la cesta di frutta proporre un'interazione o un dettaglio che dia un motivo per osservare l'opera. Non cambiare domande solo per aumentare la difficoltà. I dettagli devono essere riconoscibili nell'immagine mostrata.

Controllare la centratura del Cartellino come indicato sopra. Provare la selezione evidenziata nei giochi interessati e correggere eventuali bordi sopra i pulsanti. Verificare se gli indizi dei Miti nei dipinti permettono di rispondere senza conoscere già il quadro e se la soluzione mette il personaggio in primo piano.

### E — Ritratti dei personaggi

Punto 1. Studiare ritratti e linguaggio della sala prima di proporre immagini meno artificiali, con personalità distinte e coerenti con il ruolo. Verificare i media già disponibili e i loro diritti o provenienza prima di sostituirli. Non utilizzare ritratti generici che perdono riconoscibilità. Verificare tagli, leggibilità e qualità nelle dimensioni effettive in cui appaiono. Se non ci sono media adatti o strumenti disponibili, consegnare una proposta concreta e segnalare il limite, senza dichiarare il punto risolto.

## Lavori verticali da lasciare per ultimi

Questi tre incarichi richiedono ciascuno una propria direzione visiva e interattiva. Prima osservare il gioco e i media esistenti, poi definire una proposta concreta e realizzarla. Conservare la continuità dei salvataggi e verificare i passaggi modificati. Evitare di affrontarli come semplice restyling di schede.

### F — Filo di Arianna e musica

Punti 22 e 23. Il filo e il labirinto devono guidare l'attenzione e spiegare l'azione attraverso la scena. Ridimensionare e ripensare i medaglioni. Rendere i luoghi e gli incontri memorabili senza perdere leggibilità, orientamento o accessibilità.

La musica attuale è percepita come fastidiosa e monotona. Ascoltare i brani e i punti di transizione disponibili, cercare una soluzione coerente con la durata reale dell'esperienza e verificare loop, volume e preferenze. Documentare la provenienza e l'autorizzazione dei media utilizzati. Non dichiarare una colonna sonora migliorata senza averla ascoltata.

### G — Telaio del ritorno e mappa

Punti 26 e 27. La promessa è entrare in un vero telaio. Tessitura, immagini e interazione devono raccontare Penelope e il viaggio, evitando una griglia generica. Valutare quali immagini risultano fiabesche e se possano essere recuperate o sostituite con media adeguati.

La mappa piace al proprietario. Valorizzarla e portarla fuori dal telaio. Le tappe si assegnano **sulla mappa**, non in una lista sottostante. Prevedere anche un modo accessibile per usare gli stessi punti. Verificare piazzamento, ordine, conferma e ripresa.

### H — Discesa nell'Inferno

Punto 29. Dare spazio alla voragine e raccogliere il riepilogo in un elemento laterale discreto, adattato al telefono. All'apertura di un cerchio dare quasi tutto lo schermo all'immagine e mettere il titolo del cerchio in alto. Il clic sui personaggi apre il loro verso in una piccola nuvola sull'immagine, con il nome del personaggio visibile. La domanda si rivela solo su richiesta. Quando appare, i versi si nascondono. Curare mistero, leggibilità, accessibilità e ritorno alla mappa.

## Testo da incollare in una nuova chat

> Lavora all'incarico **[lettera e titolo]** di `docs/PIANO_REVISIONE_ARTE_MITO.md`. Leggi anche `AGENTS.md`, `README.md`, `docs/STATO_PROGETTO.md`, `docs/README.md`, la documentazione pertinente e i punti originali indicati. Parti dal commit integrato più recente di `codex/arte-regia`, in un worktree e branch dedicati. Prima di modificare guarda il gioco attuale e controlla `git status --short`. Cura l'identità dell'esperienza e l'usabilità desktop e mobile, evitando di uniformare tutto sul marrone. Mantieni i salvataggi compatibili e documenta eventuali decisioni di comportamento. Fai verifiche locali mirate, senza servizi remoti o collaudi invasivi. Consegna un commit, i file modificati, cosa hai verificato, le scelte prese e ciò che resta incerto. La regia integrerà e valuterà il risultato.

## Criteri della regia

Per ogni consegna controllare che risolva i punti assegnati, che l'opera sia protagonista e che il gioco abbia una propria atmosfera. Guardare schermate reali a una larghezza desktop e una mobile, incluse selezione, conferma e risultati quando interessati. Verificare che i controlli siano raggiungibili e che non coprano il contenuto. Per modifiche a meccaniche e salvataggi, controllare almeno il caso rappresentativo e la ripresa.

Integrare un branch alla volta, verificare i conflitti e provare il risultato complessivo. Eseguire i controlli prescritti dal progetto e aggiornare lo stato con ciò che è stato davvero verificato. Segnalare problemi residui, assunzioni e aspetti che richiedono il giudizio del proprietario. Il proprietario giudica il risultato solo dopo la revisione della regia.
