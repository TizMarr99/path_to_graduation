# Stato del progetto e lavoro rimanente

## Arte, Mitologia e Letteratura · La tela del ritorno

Punti 26 e 27 sul branch `codex/telaio-ritorno`. [Studi e confronto con le schermate](media/telaio-studi/README.md). [Seconda revisione a sei strisce](media/telaio-studi/strisce/README.md). Ogni striscia e il suo peso aprono un episodio. La navetta conferma definitivamente la risposta. Dopo la sesta si può attendere la notte e sfilare il filo. La rotta si ricompone sulla carta scegliendo una tappa, un lembo e poi l’azione nel dettaglio. Sulla mappa si può cambiare la rotta fino alla conferma. Occorrono 4/6 per fase. ID invariati. [Compatibilità delle bozze](GUIDA_SVILUPPO.md).

Chromium con dati locali a 1366, 360 e 320 px ha verificato il percorso da zero a 12/12, la tastiera, il tocco, lo zoom, la rimozione, lo spostamento e la ripresa della mappa vuota e parziale. A 390 px con animazioni attive verificati trascinamento, passaggio alla notte e invio di risposte errate. Restano da verificare un telefono fisico, l’ascolto prolungato e la ripresa con un profilo remoto di prova.

## Arte, Mitologia e Letteratura · Il filo di Arianna

[Revisione dei punti 22 e 23](PIANO_FILO_ARIANNA.md). Orfeo, Perseo e Teseo hanno ambienti, epiloghi e temi sonori distinti. La fiaccola si può trascinare. Il tocco ispeziona il bronzo e una seconda azione annoda il filo. La vista generale e il riepilogo delle domande restano disponibili. Punteggio e formato della bozza sono invariati.

## Arte, Mitologia e Letteratura · Galleria e Miti nei dipinti

**Integrato su `codex/arte-regia`.** Il restauro ha una griglia 2×5 con due falsi, riserva dinamica, trascinamento e alternativa con selezione. Le bozze a cinque posti si riprendono nelle due file dove erano già state collocate tessere autentiche. La lanterna e il punto di fuga si possono posizionare e trascinare sul dipinto. Per tracciare una linea, il righello segnala in successione i due punti da indicare.

In Dentro l’opera la *Grande onda* di Hokusai prende il posto della *Canestra di frutta*. La domanda su Seurat chiede di seguire il guinzaglio nella *Grande Jatte*. A Rouen si confrontano tre versioni e si osserva il portale. Nel ritratto di Picasso si abbinano due tratti del volto ai rispettivi punti di vista e si confermano insieme. I quesiti aggiornati mantengono gli ID dei round e le risposte già confermate vengono valutate secondo il quesito precedente. Nei Miti nei dipinti ogni domanda guida verso un dettaglio e l’indizio aiuta a ricavare il nome.

**Verificato localmente.** In Chromium con dati simulati verificati il restauro a 1366 e 360 px, il righello e il trascinamento del punto di fuga, le nuove domande e l’acquisto dell’indizio nei Miti. Controllato anche che campo e conferma siano separati in Indovina il mito. Per Dora Maar, verificati modifica, ripresa dopo il ricaricamento e conferma dei due abbinamenti a 1366 e 360 px. Build, lint e 60 test Node superati sul codice integrato.

**Aperti prima dei tre giochi principali.** Ritratti di Virgilio e Minosse e revisione della scelta delle opere nei Miti nei dipinti. Fetonte, Europa e Andromeda sono il catalogo attuale. I nuovi indizi aiutano a rispondere, ma la scelta va rivista per avere miti più familiari con un dettaglio decisivo leggibile nel quadro. Restano il Telaio con la mappa e la Discesa nell’Inferno.

## Arte, Mitologia e Letteratura · Ombre, Illusioni e Cartellino del 31 dicembre 2026

**Integrato in locale su `codex/arte-regia`.** In Ombre rubate il telo è circondato da quattro lampade orientate e la sequenza gratuita dura tre secondi. Dopo l’osservazione, si sceglie una lampada e si conferma l’acquisto di 1 credito. Due viste al massimo per opera, riaccendibili fino alla risposta. Scadenze e acquisti conservano il formato precedente.

**Gabinetto delle illusioni.** La nuova vista di partenza è casuale e molto deformata. L’esplorazione con zoom dura quanto si vuole. Dopo il blocco, la vista esplorabile lascia il posto alla riproduzione con il dettaglio coperto e compare la domanda. La prova si supera con 2 opere su 3, in base alle risposte confermate. Nei controlli con dati simulati in Chromium, a 1366 e 360 px, verificate le tre maschere, la ripresa dopo il blocco e la vittoria con due risposte esatte.

**Cartellino sabotato.** Su desktop il cartellino resta al fianco dell’opera, centrato sull’immagine. Il comando di zoom e i dati autentici della seconda fase rimangono sotto il quadro. Su telefono il cartellino rimane sotto l’opera.

**Verifica locale.** Build, lint e 60 test Node superati. In Chromium con dati simulati, a 1366 e 360 px, verificati i cinque allineamenti del Cartellino e l’allineamento dopo la conferma, il ripristino dello zero e la ripresa della vista, gli acquisti e il loro stato dopo il ricaricamento. Resta da valutare su telefono reale quanto siano riconoscibili le sagome nei tre secondi e quanto siano intuitive le regolazioni alle prime partite.

## Arte, Mitologia e Letteratura · prima revisione visiva del 30 dicembre 2026

**Implementato in locale su `codex/arte-regia`.** La sala ha una cornice propria. Le divinità si osservano sopra i due campi dei nomi, i legami si scelgono sui rami di un albero e titoli e versi si scrivono sulla pagina. Il Cartellino mostra un’opera per volta e propone le correzioni solo per i dati falsi individuati. Conserva la soglia 7/10. Anche le bozze precedenti usano la nuova regola alla consegna. I risultati già salvati restano invariati.

**Navigazione e risposte.** La mappa scorre e contiene il collegamento alla raccolta. Prima della prima cartolina il comando spiega come sbloccarla e l’accesso diretto a `/mete` rimanda alla Mostra. Rivisti dialoghi, riepiloghi e istruzioni di conferma. In caso di errore, i ragni e il suono restano attivi fino alla chiusura del risultato, nel rispetto delle impostazioni audio.

**Indizi.** In Indovina il mito ed Enigmi per immagini la prima traccia è gratuita. Le successive costano 1, 2, 3 e 4 crediti secondo il numero di tracce disponibili. Il prezzo riparte a ogni round. In Cultura generale e Miti nei dipinti il singolo aiuto costa 1 credito e si compra nella barra inferiore. Il Pantheon presenta quattro modelli geometrici e conserva il nome del solido nella risposta. Nei dipinti la soluzione inizia dal nome del personaggio. I titoli già accettati restano validi.

**Verificato localmente.** Build, lint e 52 test Node superati. Controlli mirati in Chromium con dati sintetici su mappa, Cartellino, dèi, poesia, indizi, Pantheon e risposta errata. Durata del loop verificata con audio simulato. Nessuna verifica su servizi remoti o telefono fisico.

Per i punti ancora aperti vale l’elenco in testa a questo documento.

## Arte, Mitologia e Letteratura · viaggi e artefatto

Il risultato della prova rivela la cartolina fronte-retro appena vinta. Roma è il premio per Arte, Napoli per Mitologia e Firenze per Letteratura. La raccolta **Le tue mete** si trova a `/mete`. La quattordicesima prova superata fa apparire il Filo di Arianna, illumina il portale nell’hub e fa partire, dopo il salvataggio, la sola mail dell’artefatto con il link alla raccolta. Buckley accompagna la sala, Satie le prove della Galleria e tre temi originali i labirinti. L’apertura di Liszt introduce la discesa di Dante, seguita dal vento. [Soglie, cartoline, invio e colonna sonora](PREMI_ARTE_MITO.md)

**Collaudo dei premi.** Supabase Test riattivato. Verificati sblocco, ripresa della Tela, soglia globale, cartoline e riapertura di un archivio con un profilo fittizio. La Preview Vercel apre la raccolta dopo il login dal link della mail. La migration di tracking è applicata in Test e produzione. Una sola mail di prova è arrivata in Gmail tramite Resend. Il mittente è stato provato dall’handler locale perché la Preview manca delle chiavi server. In produzione `TEST_EMAIL` è vuota. [Dettagli della verifica](PREMI_ARTE_MITO.md#verifica)

## Arte, Mitologia e Letteratura · giochi di fase 2

**Implementato il 28 dicembre 2026.** La sala ha 7 zone, 18 giochi e 65 elementi editoriali. Ogni gioco pesa un punto. La soglia del 75% corrisponde a **14/18**. Il catalogo usa le opere selezionate e contiene Tela del ritorno, Discesa nell’Inferno, Ombre rubate, Gabinetto delle illusioni, Restauro, Cartellino in due fasi e Filo di Arianna. Sono attivi anche i nuovi quesiti di Galleria, dèi, Storie, Biblioteca ed Enigmi. [Regole editoriali](CONTENUTI_ARTE_MITO.md#struttura-di-riferimento) · [Contratti di gioco e salvataggi](GUIDA_SVILUPPO.md#arte-mitologia-e-letteratura)

**Decisioni per il collaudo.** Indizi di Indovina il mito, Enigmi per immagini e Cultura generale, e ogni riaccensione di Ombre, costano 1 credito. Le tolleranze delle interazioni sui dipinti e delle illusioni sono iniziali. Resta da calibrare la riconoscibilità delle sagome in cinque secondi, specialmente da telefono.

**Verificato localmente.** Build, lint e 52 test Node superati. Resta l’avviso Vite sulle dimensioni del bundle. Chromium con RPC simulate ha percorso Tela e Inferno a 1366×768 e 360×800, compresi ricaricamento delle risposte, correzione, vittoria a 14/18 e riapertura di un unico archivio. Verificati anche la conferma in due fasi del Cartellino, il timer e le due riaccensioni di Ombre, la vista congelata delle Illusioni, il Restauro con due tocchi e un indizio di Cultura generale conservato dopo il ricaricamento.

**Rifinitura su telefono.** Tela e Cartellino mostrano una scheda per volta con una selezione numerata e lo stato delle risposte. Sul telaio le miniature precedono la mappa, con tappe selezionabili anche dai pulsanti sottostanti. L’Inferno offre comandi testuali per i versi e riporta il focus al titolo quando si cambia scena. Nel Gabinetto i tre cursori principali rimangono vicini all’opera e le inclinazioni si aprono su richiesta. In Ombre il comando di conferma appare insieme alla risposta dopo l’osservazione. Lo zoom delle gallerie è un dialogo nativo con chiusura tramite Escape e ripristino del focus. Le schermate riusano palette, pulsanti e schede della stanza precedente e le utility Tailwind esistenti. Chromium con dati sintetici ha verificato i flussi rivisti anche a 320 px.

**Rifinitura desktop del 29 dicembre 2026.** Il layout condiviso affianca immagini e controlli quando il pannello di gioco raggiunge 40 rem. L’Inferno, la Tela e Arianna tengono mappe, versi, frammenti e medaglioni a portata dei rispettivi comandi. Restauro, Galleria e le interazioni sul dipinto affiancano il materiale alla risposta. Illusioni conserva la stessa posizione del quadro tra regolazione e scelta. Il telo delle Ombre usa i media già preparati per la luce e viene portato interamente in vista prima di avviare i cinque secondi. I risultati con immagini mostrano in parallelo soluzione e media, con spazio per i comandi globali. Il layout compatto usa i componenti condivisi e le utility Tailwind esistenti.

**Collaudo desktop.** Chromium con RPC simulate ha verificato a 1024×600 e 1366×768 le interazioni dei giochi rivisti, inclusi timer, piazzamenti, salvataggi e risultati. A 1920×1080 verificata l’apertura di tutti i 18 giochi, senza errori JavaScript né overflow orizzontale. A 360 px riprovati Tela, Inferno, Cartellino e Illusioni.

**Da completare.** Collaudo su telefono reale per la taratura di Ombre, Illusioni e dei tocchi sui dipinti. La pubblicazione della sala in produzione è ancora da fare.

## Arte, Mitologia e Letteratura · media e prototipo precedente

La consegna dei media comprendeva 121 file e quattro opere recuperate. Erano già selezionati la nuova mappa dell’Inferno, i rendering del Discobolo, i materiali sovrapponibili delle tre griglie di Arianna e gli arazzi rifiniti per la Tela del ritorno. Il filo di Arianna era già integrato con tre labirinti e soglia 2/3 sul gruppo esistente `am-pezzo-mito`. [Selezioni e prove a 360 px](media/verifica-rifinitura/README.md) · [Inventario e fonti](MEDIA_ARTE_MITO.md)

**Veduta e mappa della sala.** Un atrio ottagonale in pietra e marmo sostituisce lo sfondo del prototipo. La mappa dall’alto mostra sette ambienti distinti e usa gli stessi ID di zona. Virgilio e Minosse occupano i ruoli di guardiano e inquisitore con ritratti frontali a colori ispirati alle incisioni di Doré. [Veduta e navigazione](MEDIA_ARTE_MITO.md#sala-e-navigazione)

**Dialoghi di sala.** L’ingresso riprende le figure a tempo della sala di Miranda. Virgilio commenta le risposte corrette e ha battute per gli aiuti del Guardiano. Minosse interviene sugli errori e sulle esitazioni. [Personaggi](MEDIA_ARTE_MITO.md#personaggi)

**Verifica dei dialoghi.** Build, lint e 40 test Node superati. In Chromium a 360 px, con un profilo simulato, sono state verificate le due introduzioni, le battute su una risposta giusta e una errata e l’intervento di Minosse dopo un’esitazione.

**Verifica di Arianna.** Build, lint e 40 test Node superati. Verificati 8 percorsi per Orfeo, 8 per Perseo e 16 per Teseo, con una sola sequenza corretta per ciascun labirinto. Chromium a 360 px ha verificato ispezione prima della scelta, riavvolgimento, incontro a schermo intero, ripresa da una bozza serializzata e punteggio. Il test browser usa dati locali e il renderer registrato, senza collegarsi a Supabase.

### Configurazione storica da 20 giochi

**Progettazione editoriale dei [quattro giochi](CONTESTO_CHAT.md#ordine-di-lavoro-consigliato).** Dopo `bfb9baa` sono stati definiti Il filo di Arianna, La tela del ritorno, La discesa nell’Inferno e Le ombre rubate. I conteggi qui sotto descrivono il prototipo che precedeva l’integrazione.

La sala `arte-mito-letteratura` ha 7 zone, 20 giochi giocabili e 20 prove a punteggio, con soglia 15/20. Opere e autori ha quattro round (due titoli e due autori), Il filo di Arianna e Le cronache di Omero appartengono alle Storie. Lo Sguardo e Indovina il mito hanno tre round e soglia 2/3. La Galleria include Il cartellino sabotato in una schermata unica con tre opere e tre errori distinti. La zona degli dèi contiene quattro ritratti con doppio nome e tre domande con coppie illustrate di simboli. Dante comprende Geografia e contrappasso (4 round), Dai versi al personaggio (3 round) ed Episodi (3 sequenze da riordinare), con punteggi indipendenti. Gli enigmi è l'ultima zona; Cultura generale contiene 10 domande, con soglia 7/10. [Specifica e dati di prova](PASSAGGIO_ARTE_MITO.md)

**Verifica della revisione precedente.** Chromium desktop e mobile con tredici risultati iniziali simulati, cinque sottogiochi completati fino alla soglia 12/17, ripresa dei round dopo refresh e un unico archivio. Build, lint e 40 test Node superati. Il collaudo browser delle meccaniche riviste resta da eseguire.

**Verifica della revisione intermedia.** Build, lint e 40 test Node superati. Le asserzioni di Arte e Mitologia coprivano i conteggi ridotti, la scelta delle coppie, la conferma unica dei cartellini e la soglia 12/18. Resta il warning sulla dimensione del bundle.

**Verifica della revisione precedente.** Build, lint e tutti i 40 test Node superati. Controllati il cartellino a tre opere con selezioni distinte, l'ordine dei tre giochi di Dante, le sequenze esatte/errate, la resa del riordino ripreso e la soglia 13/19. Il collaudo di navigazione nel browser e la Preview restano da eseguire. Resta il warning sul bundle.

**Configurazione precedente.** Diciannove prove, 79 round ed elementi, soglia 14/19. Build, lint e 40 test Node superati. Una verifica breve con sessioni React simulate ha attraversato Cartellino → Un dio, due nomi, Simboli → Il pezzo mancante del mito, Episodi → Arte e miti in emoji e Cultura generale → conclusione della stanza. Verificati conferma unica, ripresa del riordino e soglia di vittoria. Nessuna sessione browser estesa e nessun servizio remoto.

**Omero.** Venti prove, 83 round ed elementi, soglia 15/20. Build, lint e 40 test Node superati. Verificate classificazione 5/6, ripresa delle selezioni, soglia 3/4, passaggio da Omero alla Biblioteca e soglia della sala. Resta il collaudo visivo nel browser.

**Fase 2 editoriale, sei zone consolidate.** Le [scelte del form](CONTENUTI_ARTE_MITO.md) aggiornano la fase 1 di `5f28863`. Coperti 77 posti in 17 giochi, senza eccedenze. In Galleria O1 è la Venere di Milo, IN4 resta Dora Maar con il quesito rivisto e Degas va in riserva. Prima della separazione dell’Odissea, Omero prevedeva 6/6 nel primo round e 3/4 complessivo. La Biblioteca conserva due terne da 2/3 e l’80% arrotondato per eccesso nei completamenti, con B6 a 4/5. Cultura generale richiede 9/12 con 10 aperte e 2 scelte singole. Revisione solo documentale, locale. Il prototipo resta a 83 elementi con i vecchi schieramenti a 5/6 e dieci domande di Cultura generale.

**Dante, previsto dal 24 dicembre 2026.** [La discesa nell’Inferno](CONTENUTI_ARTE_MITO.md#la-discesa-nellinferno) sostituirà le tre prove con un solo round. Quattro cerchi esplorabili, versi sulle figure, riconoscimenti aperti e domanda a scelta singola sul contrappasso senza anticipare i personaggi. Prima della separazione dell’Odissea il piano contava 7 zone, 18 giochi e 78 elementi. Soglie da ricalibrare. Il prototipo giocabile resta invariato.

**Odissea, prevista dal 24 dicembre 2026.** [La tela del ritorno](CONTENUTI_ARTE_MITO.md#la-tela-del-ritorno) diventa un gioco autonomo al posto del quarto round delle Cronache, che conservano i tre round dell’Iliade. Sei scene da riconoscere e riordinare, con punteggi separati e soglia da calibrare. Prima del Filo di Arianna il piano contava 7 zone, 19 giochi e 78 elementi. Revisione solo documentale.

**Restauro, previsto dal 24 dicembre 2026.** [Il laboratorio di restauro](CONTENUTI_ARTE_MITO.md#il-laboratorio-di-restauro) sostituirà i tre ritagli. Conteggi invariati. Confermate La danza e La camera di Vincent. R3 assegnato ad Amore e Psiche di Canova. D4 eliminato. Revisione solo documentale.

**Bottega del pittore, prevista dal 24 dicembre 2026.** Approvati [la lanterna di Goya e il righello di Leonardo](CONTENUTI_ARTE_MITO.md#la-bottega-del-pittore) al posto delle scelte singole M1 e IN3. Tolleranze da calibrare sulle immagini definitive. Revisione solo documentale.

**Il filo di Arianna, previsto dal 24 dicembre 2026.** [I tre labirinti](CONTENUTI_ARTE_MITO.md#il-filo-di-arianna) sostituiscono i quattro round del Pezzo mancante del mito. Prima delle illusioni il piano contava 7 zone, 19 giochi e 77 elementi. Calibrare la difficoltà alla stesura dei quiz. Prototipo invariato.

**Il gabinetto delle illusioni, previsto dal 24 dicembre 2026.** [Gioco autonomo](CONTENUTI_ARTE_MITO.md#il-gabinetto-delle-illusioni) su Holbein, Arcimboldo e Dalí. Dentro l’opera mantiene Seurat. Soglia 4/6. Vista e figura insieme sbloccano la seconda prova. Restano da calibrare le tolleranze. Il piano passa a 7 zone, 20 giochi e 80 elementi. Solo documentazione, prototipo invariato.

**Enigmi per immagini, previsto dal 24 dicembre 2026.** [Il pittore cieco e i miti in emoji](CONTENUTI_ARTE_MITO.md#enigmi-per-immagini) sostituiranno i quattro round in emoji. Soglia 3/4 e conteggi invariati. Solo documentazione.

**Le ombre rubate, previste dal 24 dicembre 2026.** [Due round di memoria visiva](CONTENUTI_ARTE_MITO.md#le-ombre-rubate) su Discobolo e Pensatore chiudono Lo sguardo. Prospettiva più nota riservata alla soluzione. Prima dei tagli il piano contava 7 zone, 21 giochi e 82 elementi. Solo documentazione, prototipo invariato.

**Tagli editoriali del 24 dicembre 2026.** Rimossi dal [piano](CONTENUTI_ARTE_MITO.md#struttura-di-riferimento) i tre round delle Cronache di Omero sull’Iliade, i sei della Timeline delle opere e il posto vacante D4. Restano quattro Dupe e la Tela del ritorno autonoma. Prima della fusione dei giochi museali il piano contava 7 zone, 19 giochi e 72 elementi. Prototipo invariato.

**Fusione e tagli del 24 dicembre 2026.** Il [Cartellino sabotato](CONTENUTI_ARTE_MITO.md#il-cartellino-sabotato) integra Opera e museo e passa da tre a cinque opere. Due fasi con cinque individuazioni e cinque correzioni a scelta singola, soglia 7/10. Cultura generale scende da dodici a nove quesiti (rimossi A3, M4, L3). Piano editoriale aggiornato a 7 zone, 18 giochi e 65 elementi. Solo documentazione, prototipo invariato.

## Manutenzione del gioco personale — 30 novembre 2026

Le stanze sbloccate mantengono l’accesso quando finiscono tentativi o vite. La mappa indica il limite e lascia consultare i giochi risolti nella sessione. L’introduzione della sala resta al primo ingresso. Anche il messaggio dell’aiutante compare al primo ingresso nel relativo gruppo. Dopo «Inizia la prova» il gioco registra la visita e apre direttamente la prova ai rientri successivi. Nei salvataggi precedenti il gruppo in corso e quelli con risultati sono considerati già visitati. Il risultato offre **Chiudi** per rivedere le risposte in sola lettura e **Continua** per avanzare. Nei salvataggi precedenti si mostrano le scelte disponibili.

In **Dev** si possono modificare i contenuti delle singole prove, sostituire immagini, audio e video caricandoli da dispositivo e riaprire un gioco con anteprima dei crediti. Le email premio partono dopo il salvataggio, anche se si cambia schermata. Gli errori offrono un nuovo tentativo. La migration aggiorna contenuti e tracking e ripristina l’accesso se una vecchia sessione attiva prova che la sala era già stata aperta. Vedere [Gestione admin](GESTIONE_ADMIN.md) e [Configurazione](CONFIGURAZIONE.md#email).

**Verifica locale:** lint, build e 33 test Node. Chromium con risposte RPC simulate ha verificato la navigazione nella sala già aperta a zero vite e tentativi, il pulsante **Chiudi** e le risposte conservate, la modifica editoriale visibile al successivo ingresso e il nuovo tentativo d’invio. I quattro handler sono stati provati con Resend e Supabase simulati. La migration è stata verificata su uno schema PostgreSQL locale minimo con dati sintetici, inclusi i permessi dell’editor e la revisione indipendente dal tracking. La consegna effettiva delle mail resta da verificare in Resend.

**Verifica delle precisazioni:** Chromium con servizi simulati ha verificato l’intro alla prima visita del gruppo, l’accesso diretto dopo il ricaricamento e il caricamento di un file nell’editor con salvataggio del nuovo URL. Il collaudo con lo schema del progetto Supabase Test ha confermato permessi, editor, bucket e tracking. La migration è applicata in produzione con versione `20261130005149`. Lo stesso SQL è registrato nel database Test con la versione `20261130005038` assegnata dal servizio al momento del collaudo. Dopo il rebase su main sono passati lint, build e tutti i 39 test della suite. `TEST_EMAIL` risulta configurata per la produzione. Se valorizzata, sostituisce il destinatario del profilo.

## Schermo intero facoltativo — 18 novembre 2026

**Implementato localmente:** comando con icona accanto alla musica, disponibile in tutte le pagine sui browser che espongono la Fullscreen API. Il clic porta l'intero documento a schermo intero; il comando consente di uscirne e si aggiorna anche all'uscita tramite Esc o comandi del browser. Richieste concorrenti disabilitate durante il cambio e messaggio recuperabile in caso di rifiuto. I controlli condividono un contenitore che rispetta le aree sicure; la barra inferiore delle prove riserva spazio per entrambi su desktop. Nessuna modifica a mappe, ID, progressi o backend. Dettagli nella [guida sviluppo](GUIDA_SVILUPPO.md#schermo-intero).

**Verificato localmente:** build e lint superati; resta il warning bundle preesistente. Finestra Chrome individuata tramite Computer Use, ma il collaudo visivo è stato interrotto automaticamente al tentativo di aprire una scheda locale perché non era possibile verificare l'URL corrente con sufficiente certezza. L'anteprima isolata con backend simulato è stata predisposta e poi rimossa; ingresso/uscita effettivi, mappe, scroll e dialoghi fotografici in fullscreen **non verificati nel browser**. Nessuna scrittura remota, risposta di gioco, email o reset.

## Abbinamento scatti e cultura generale — 18 novembre 2026

**Implementato localmente:** numeri degli scatti assegnati nell'ordine effettivamente visibile, con identiche etichette sulle destinazioni e sulle nuove soluzioni; selezione automatica del prossimo scatto libero in quell'ordine. Rimossi i «?» tra numero e stato. Abbinamento con due passaggi espliciti, miniature degli scatti assegnati, rimozione separata, contatore e conferma finale. Cultura generale con foto più grandi e risposta affiancata, campioni colore e opzioni più leggibili. ID, risposte, punteggi e progressi conservati. Dettagli nelle [rifiniture UI giochi](RIFINITURE_UI_GIOCHI.md#abbinamento-scatti-e-cultura-generale--18-novembre-2026).

**Verificato:** build/lint, tredici verifiche React e rendering server dei dodici template e delle otto domande di cultura generale. Anteprima isolata nel browser nativo: abbinamento desktop/contenitore da 390 px e assegnazione con miniatura e selezione successiva; prima domanda di cultura generale a 390 px. **Verifica visiva di cultura generale parziale:** Computer Use interrotto automaticamente durante il passaggio alle altre domande per impossibilità di verificare l'URL di Chrome. Resta il warning bundle preesistente. Nessuna risposta reale, reset, email o modifica remota.

## Redistribuzione crediti cura-corpo — 18 novembre 2026

**Implementato localmente:** dettagli 6 → 8, outfit 10 → 12, effetti 9 → 7, prodotti 5 → 6, dupe 6 → 5, emoji 8 → 6. Gli altri sei giochi conservano le ricompense precedenti. Massimo stanza invariato: 98 crediti base, 112 con i bonus Hitster. Restano formula proporzionale e arrotondamento, soglie, costi, ID e progressi esistenti; nessun riaccredito retroattivo. Dettagli nelle [decisioni finali](DECISIONI_FINALI_CORPO_MODA_FOTO.md#crediti-aggiornati--18-novembre-2026).

**Verificato localmente:** confermati i dodici importi e i totali tramite il calcolatore ricompense esistente; confronto strutturale prima/dopo limitato ai sei `creditReward`. Build e lint superati; resta il warning bundle preesistente. Nessun browser o collaudo end-to-end, nessuna operazione remota.

## Rifiniture visive giochi cura-corpo — 17 novembre 2026

**Implementato localmente:** emoji e indizi con tracce numerate e pannello risposta laterale responsive; rivelazione secondaria ciano e conferma primaria ambra. Dupe con foto A/B selezionabili, spiegazione esplicita e zoom separato. Intestazioni, avanzamento e scelte dei giochi sequenziali più leggibili; outfit, prodotti ed effetti con schede e conteggio delle risposte compilate. Conservati stile generale, dati e contratti di salvataggio. Dettagli in [rifiniture UI giochi](RIFINITURE_UI_GIOCHI.md).

**Verificato localmente:** build/lint, sette verifiche sequenziali esistenti, rendering server dei dodici template e controlli mirati di corrispondenza A/B e callback progressive. Resta il warning bundle preesistente. **Nuove schermate non verificate visivamente:** Computer Use interrotto automaticamente durante l'apertura dell'anteprima locale per impossibilità di verificare l'URL di Chrome. Nessuna risposta reale, reset, email o modifica remota.

## Hitster stili con timeline orizzontale — 17 novembre 2026

**Implementato localmente:** carte stile sopra, timeline sotto con asse continuo, freccia «Più antico → Più recente» e sei posizioni numerate; la quarta raggruppa due look contemporanei. Eliminati i menu a tendina. Collocamento e scambio tramite selezione/tocco oppure trascinamento, zoom delle foto in dialogo nativo. Su contenitori stretti carte e timeline scorrono orizzontalmente; la nuova carta rivelata viene portata nella porzione visibile del mazzo. Conservati rivelazione progressiva, ID, `visualTimelineSlots`, risposte bonus, soglie e ricompense.

**Verificato localmente:** cinque verifiche React con rendering server e callback di interazione: rivelazione/collocamento completo, scambio nella posizione doppia, rientro nel mazzo della carta sostituita e ripresa con controlli disabilitati. Build e lint superati; resta il warning di dimensione bundle. **Verifica visiva non completata:** Computer Use si è interrotto automaticamente durante l'apertura dell'anteprima locale perché non riusciva a verificare l'URL di Chrome. Le verifiche React non certificano drag-and-drop nativo, focus/zoom o resa desktop/mobile nel browser. Nessun reset, invio email o intervento sui servizi remoti.

## Continua direttamente al gioco successivo — 17 novembre 2026

**Implementato localmente:** nell'ultimo popup dei giochi sequenziali, «Continua» registra l'esito complessivo e apre direttamente il prossimo gioco non risolto nell'ordine della mappa, con l'introduzione di Andy al cambio di sottogioco. Eliminato il riepilogo complessivo aggiuntivo tra i giochi. Rimangono storico, ricompense applicate una sola volta, limiti giornalieri e conclusione/premi della sala. Nessuna modifica a ID, dati salvati o backend.

**Verificato localmente:** sette verifiche di regressione sequenziali, build e lint superati (warning bundle preesistente). Nessun browser, collaudo end-to-end, email, reset o scrittura remota.

## Rifiniture insetti: velocità, numero e visibilità — 17 novembre 2026

**Implementato localmente:** quindici insetti totali, sette vespe e otto cimici (prima: cinque per tipo). Il volo delle vespe è più veloce del 25%; battito delle ali e file originali invariati. Partenza su cinque colonne e tre righe; tre insetti ricevono destinazioni nella fascia sinistra, tre in quella destra e gli altri attraversano tutta la finestra. Le cimici risultano più luminose e contrastate, con lieve contorno chiaro e ombra scura; il lampeggio rosso resta dietro gli insetti.

**Verificato localmente:** build e lint superati, con warning bundle preesistente. Browser con stato/RPC simulati: distribuzione 7+8, movimento di tutte le copie, dodici cambi di destinazione per copia senza accumulo di animazioni, fasce laterali e filtri applicati, permanenza fino alla chiusura, ridimensionamento, movimento ridotto, arresto/ripresa e pulizia audio. Screenshot desktop 1366×768 e mobile 390×844 ispezionati al picco rosso; nessun errore JavaScript. Nessuna operazione remota.

## Insetti volanti al posto dei ragni in cura-corpo — 17 novembre 2026

**Implementato localmente:** lo sfondo degli errori usa dieci insetti, cinque copie per ciascuno dei due asset forniti nella cartella della sala. Voli curvi con destinazioni casuali rinnovate continuamente, velocità e dimensioni diverse, inclinazione e cambio di verso. GIF accelerata di 1,4× rispetto al file fornito mediante una copia con ritardo 50 ms invece di 70 ms, senza modificare gli otto fotogrammi, la trasparenza o il loop. WebP confermato animato: 121 frame da 42 ms, ali in movimento. Originali e media/logica/CSS dei ragni conservati per la prossima stanza; la GIF dei ragni resta nella radice di `public/`, dove era già stata spostata. Nuovo campo opzionale `fear.flyingInsectImageSrcs` nei contratti e nella normalizzazione. Audio, attenuazione della musica, lampeggio, popup intermedi/finali e consultazione dello storico mantengono le regole precedenti.

**Verificato localmente:** build e lint superati (warning bundle preesistente); due regressioni sequenziali esistenti superate. Browser con stato/RPC simulati: caricamento dei due file e distribuzione 5+5, spostamento di tutte le copie, dodici cambi di destinazione per copia senza accumulo di animazioni, permanenza oltre quattro secondi, audio in loop a 0,65 e musica attenuata, ridimensionamento desktop/mobile, movimento ridotto con arresto/ripresa, chiusura e ripristino dell'audio. Screenshot a 1366×768 e 390×844 ispezionati, nessun errore JavaScript. Nessuna email, modifica dei servizi remoti o reset; persistenza Supabase reale non collaudata. Dettagli nella [guida sviluppo](GUIDA_SVILUPPO.md#insetti-volanti-e-ragni-agli-errori).

## Errori con ragni, tempi e motivo admin — 17 novembre 2026

**Implementato localmente:** attraversamenti dei ragni rallentati a un terzo della velocità precedente (6,9–9,3 s per percorso), lampeggio rosso continuo a ciclo di 2,4 s fino alla chiusura del popup. Con audio attivo, effetto errore a volume 0,65 e musica ambientale/prova attenuata al 10% del volume normale; la chiusura ferma l'effetto e ripristina la musica. Riattivando l'audio durante l'effetto, il suono riprende. Rimangono rispettate la preferenza audio e quella di movimento ridotto.

Palette a **5 s**, dettagli a **10 s**, con testi aggiornati; le scadenze già salvate non vengono estese. Nel pannello dev il motivo è facoltativo per il proprio profilo: se vuoto viene registrato automaticamente «Intervento sul proprio profilo». Per altri giocatori resta obbligatorio, compresa la validazione del piano. Nessuna modifica al backend.

**Verificato localmente:** dieci test admin/sequenziali, build e lint superati (warning bundle preesistente). Browser con profili/RPC simulati: propria modifica senza motivo e causale automatica inviata, motivo obbligatorio per altro giocatore, riproduzione effettiva del file audio errore con avanzamento del player, attenuazione/ripristino della musica, velocità e ciclo del rosso, pulizia degli effetti alla chiusura. Nessun reset o intervento su giocatori reali, email o scrittura remota.

## «Termina prova» nei giochi sequenziali — 17 novembre 2026

**Riprodotto nel browser:** dopo i tre round della palette, il clic su «Termina prova» generava `Cannot read properties of undefined (reading 'preventDefault')`. Il popup intermedio chiamava `onSubmit()` senza l'evento richiesto da `PlayPage.handleSubmit`, quindi la prova non veniva valutata.

**Corretto localmente:** `SequentialRoundChallenge` inoltra l'evento del clic alla conferma finale. La correzione vale anche per gli altri giochi che condividono il template, senza cambiare draft, ID o ricompense.

**Verificato localmente:** test di regressione fallito prima della correzione e superato dopo; due test sequenziali superati. Percorso browser completo dei tre round palette, ripresa del popup finale dopo refresh, risultato complessivo e passaggio ad Attenzione al dettaglio; crediti e tentativo applicati una volta sola. Nessun errore JavaScript, con profilo e salvataggi simulati. Build e lint superati, warning bundle preesistente. Nessun reset, invio email o modifica dei progressi remoti.

## Intro responsive e osservazione foto — 17 novembre 2026

**Osservato nel browser:** l'intro della sala corpo superava la finestra anche su desktop; «Inizia i Quiz» si sovrapponeva alla musica. A 390×844 la foto della palette iniziava vicino al fondo della finestra e il timer scorreva durante la ricerca dello zoom.

**Implementato localmente:** il contenitore di gioco usa lo spazio rimasto sotto la navigazione. Intro con un solo personaggio attivo, testo su una colonna ampia e azione finale separata; su schermi bassi scorre soltanto il messaggio, con «Mostra tutto» raggiungibile. Dopo il primo messaggio, «Continua» lascia il tempo di leggere prima di passare al secondo personaggio. Spazio riservato alla musica e rispetto delle aree sicure. Palette e dettagli aprono direttamente un dialogo a tutta finestra con foto intera `object-contain`, countdown e barra residua, senza scroll né secondo clic. Palette a 4 secondi, dettagli a 7. Caricamento incompleto non consuma il tempo; errore recuperabile senza riaprire la prova. Le scadenze assolute esistenti restano valide e non si azzerano al refresh. Allo scadere il dialogo sparisce e la domanda riceve il focus.

**Verificato localmente:** build e lint superati, warning bundle preesistente; regressione sequenziale esistente superata. Browser Chrome automatico con stato e salvataggi simulati: intro e pulsanti a 1366×768, 1024×600, 390×844, 320×568 e 844×390; osservazione palette mobile, dettagli desktop/orizzontale, caricamento lento, errore e riprova, scadenza, focus e ripresa senza estensione del tempo. Screenshot ispezionati. Nessuna scrittura remota, email o reset; non è una verifica della persistenza Supabase reale.

## Popup dei round già conclusi — 17 novembre 2026

**Individuato nel browser:** il popup dell'ultimo round di Attenzione al dettaglio ricompariva dopo la registrazione del risultato complessivo. La prova era già risolta e «Termina prova» rimaneva disabilitato, intrappolando la schermata.

**Corretto localmente:** il renderer comunica esplicitamente `isResolved` ai template. I giochi sequenziali già conclusi mostrano una scheda di consultazione con «Rivedi risultato»; non riaprono il popup intermedio conservato nel draft. La consultazione usa il risultato già registrato, senza nuova valutazione o ricompensa.

**Verificato:** test di regressione React per il draft con ultimo round bloccato e per la prova ancora attiva; build e lint superati, warning bundle preesistente. Le porte locali 5173/5174 servono il codice aggiornato. Il difetto è stato osservato nella finestra Chrome dell'utente; la verifica visiva della correzione è rimasta incompleta perché Computer Use si è interrotto al tentativo di ricarica per impossibilità di verificare l'URL. Nessun reset o nuova risposta inviati.

## Pannello admin e registro crediti — 17 novembre 2026

**Implementato:** `/dev` con selezione del giocatore, operazioni configurabili su stanza/gioco/round, introduzioni, accessi, limiti globali, saldo e profilo. Anteprima con importi previsti modificabili e motivo obbligatorio; storico di movimenti/interventi, storni, ripristini e copie dello stato precedente. Accesso esclusivamente admin. Salvataggi serializzati, richieste idempotenti e revisione per bloccare le schede obsolete. La migration è applicata al backend: conserva i saldi esistenti come punto di partenza, senza ricostruire il passato. Dettagli e limiti in [gestione admin](GESTIONE_ADMIN.md).

**Verificato localmente e con servizi:** build/lint, test mirati del modello e della coda, test SQL con profili sintetici e rollback, wrapper frontend con chiave pubblica, caricamento admin e anteprime delle tre stanze. Dati reali confrontati prima/dopo e invariati; nessun reset reale o invio email. **Non completata** la verifica visiva: Computer Use interrotto automaticamente per impossibilità di verificare l'URL del browser. Frontend non pubblicato.

## Interazioni cura-corpo - 17 novembre 2026

**Implementato localmente:** palette con distrattori cromatici piu simili; zoom durante l'osservazione a tempo con chiusura automatica alla scadenza; griglie outfit/prodotti/effetti con risposta anche nello zoom e invio unico; supporti con assegnazione foto ai nomi sul modello GoT. Popup condiviso a ogni conferma dei round sequenziali; ragni sopra il pannello e in loop fino alla chiusura. Economia applicata soltanto all'esito complessivo. Dettagli e compatibilita in [implementazione cura-corpo](IMPLEMENTAZIONE_CORPO_MODA_FOTO.md).

**Verificato localmente:** lint e build superati (warning dimensione bundle). Nessun browser o collaudo end-to-end, nessuna operazione remota.


## Interfaccia sale — 17 novembre 2026

**Implementato localmente:** le introduzioni delle sale possono crescere e scorrere secondo lo spazio disponibile, così il comando «Mostra tutto» resta raggiungibile anche con testi lunghi; su schermi piccoli viene mostrato un solo personaggio e messaggio alla volta. La pagina di gioco occupa tutta la larghezza, senza la cornice di padding del contenitore generale. Nella mappa i punti di accesso mostrano il nome della zona e la lista laterale usa righe leggibili con scorrimento quando necessario. L'audio ambientale continua durante prove e risultati quando la musica è attiva; lascia spazio alla musica specifica di una prova. Le porte già sbloccate di `serie-film` e `cura-corpo` restano navigabili anche con i limiti giornalieri esauriti: il blocco si applica alle prove.

**Verificato localmente:** build e lint superati. Con un profilo autenticato, entrambe le porte aprono la rispettiva route; la mappa di `serie-film` e `cura-corpo` si apre, e la selezione di una zona in `cura-corpo` mostra l'intro della prova. La verifica ha anche rivelato che la consultazione di un archivio richiamava nuovamente `registerRoomOutcome` a ogni rimontaggio, causando il lampeggio della mappa e nuove scritture del riepilogo. Ora l'effetto di registrazione esclude gli archivi in sola lettura. Il profilo di verifica era reale: prima della correzione, l'apertura dell'archivio ha attivato quel percorso remoto; nessuna risposta di prova è stata inviata e nessun reset è stato eseguito. La riproduzione dei file audio e la resa delle intro di stanza su tutte le dimensioni non sono state certificate.

## Correzione sblocco Sala delle Ombre — 17 novembre 2026

**Implementato:** saldo crediti sempre visibile nella mappa. Le porte rivelate di serie-film e cura-corpo aprono la conferma acquisto anche senza un `pendingBridge` conservato nel salvataggio. La disponibilità segue gli stessi requisiti della rivelazione (progressi musica per serie-film; completamento serie-film o passaggio pendente per cura-corpo). Un passaggio narrativo ancora da completare continua a portare alla route bridge. La modale mostra costo, saldo e crediti mancanti; soltanto la conferma acquisto è disabilitata con saldo insufficiente. Con limiti giornalieri esauriti è possibile acquistare, entrando il giorno seguente. Nessuna modifica a prezzi, progressi salvati o servizi remoti.

**Verificato localmente:** lint e build superati; resta il warning sulle dimensioni del bundle. Nessun collaudo browser o con Supabase.

Aggiornamento **16 novembre 2026**, cura-corpo: **implementati** i dodici giochi definitivi, 59 elementi, vittoria 8/12, regalo Kodak Charmera e nessun sottopremio attivo. Round sequenziali irreversibili, timer 3/7 secondi, timeline a sei caselle e stato persistibile: vedere [implementazione e compatibilità](IMPLEMENTAZIONE_CORPO_MODA_FOTO.md). Mappa, sfondo, audio e personaggi sono fuori da questo intervento. Le cifre 18 giochi/11 vittorie riportate nell'analisi storica sotto sono superate per la configurazione attiva della stanza. Verifiche di questa revisione: solo lint e build, senza browser o collaudi di gioco.

Verifiche del **17 novembre 2026** per questa revisione: build superata; lint segnala l'errore preesistente `react-refresh/only-export-components` in `.visual-check.jsx:9` (file dell'utente non modificato né eseguito). Dettagli nella nota d'implementazione.

Analisi storica del **24 ottobre 2026** sul workspace, incluse modifiche locali. Non è una certificazione del deploy. Priorità sotto proposte tecniche, da adattare agli obiettivi del regalo.

## Implementato nel codice

| Area | Evidenza e copertura |
| --- | --- |
| Ingresso | Home VIP, codice personale, bootstrap sessione, logout e route protette |
| Hub | Sala Ombre con porte, rivelazione/sblocco, progressione e artefatti |
| Musica | JSON con 12 sfide, UI, vittoria a 8 corrette e due email premio |
| Serie e film | JSON con 39 sfide, 13 gruppi, sottopremi, modale vittoria e due email |
| Corpo/moda/fotografia | JSON con 18 sfide, 18 gruppi, tre sottopremi e riuso della modale vittoria |
| Motore sfide | 19 tipi registrati, normalizzazione, input/runtime, rendering, valutazione e feedback |
| Sessioni | Avanzamento, draft e risultati persistibili, ripresa della sessione |
| Economia e limiti | Crediti, indizi, acquisto accessi, default di 3 tentativi e 2 vite giornalieri |
| Narrazione | Personaggi, commenti, audio, effetti paura, mappe e passaggi tra sale |
| Persistenza | Wrapper Supabase, payload normalizzati, riepiloghi e archivi delle sale |
| Admin | Pagina riservata e metodi di modifica/reset |
| Email | Quattro handler Resend con destinatario da database o override test e tracking |

Queste funzioni richiedono comunque verifica interattiva e servizi configurati. La sala cura-corpo e i nuovi template erano fra i file modificati/non tracciati durante l'analisi: la documentazione li include, anche se potrebbero non essere ancora nella revisione condivisa.

## Mancanze accertate nel repository

| Priorità proposta | Lacuna | Criterio di completamento |
| --- | --- | --- |
| Alta | Schema base Supabase, RPC principali, grant e policy non versionati integralmente | Un database di test vuoto può essere inizializzato e supporta login, salvataggio, admin e archivi |
| Alta | `.env.example` non elencava la service role richiesta dagli handler e conteneva un valore dall'aspetto di chiave Resend | Esempio con soli placeholder e tutte le variabili; sistemato nella documentazione/configurazione di questo intervento. Se quel valore era una credenziale reale, resta da revocarlo presso il provider |
| Media | `crittografia-logica` resta uno slot; `arte-mito-letteratura` dispone soltanto del prototipo descritto sopra | Inserire e collaudare domande e media definitivi |
| Media | Corridoio/finale previsto nel design senza route dedicata attuale | Definire e implementare finale, utilizzo artefatti ed esito complessivo |
| Media | Nessun endpoint email specifico per cura-corpo | Decidere se serve e, in caso positivo, implementare premio, trigger, template e tracking |
| Media | Nessuno script test o suite di test di gioco identificata | Copertura mirata per scoring, serializzazione/ripresa e transizioni critiche |
| Bassa | Bundle frontend oltre 500 kB minificati | Valutare caricamento differito di pagine/template e misurare il risultato |
| Bassa | Nessun vincolo Node `engines` nel package | Documentare/fissare una versione verificata per sviluppo e deploy |

## Da verificare, non dichiarato guasto

- Schema effettivo, autorizzazioni RPC, colonne email e migration archivi nell'ambiente Supabase in uso.
- Ripresa dopo refresh di ogni template, soprattutto round, timer e indizi progressivi.
- Integrità di immagini/audio/video dei JSON e comportamento mobile/touch.
- Salvataggi ravvicinati: il provider usa debounce di 900 ms ma non mostra una coda di scritture. Verificare risposte fuori ordine e uscita prima del salvataggio.
- Invii concorrenti e errore dopo l'invio email ma prima del tracking: il controllo attuale non è una garanzia atomica contro duplicati.
- Coerenza dei testi, mittenti e premi della modale condivisa da serie-film e cura-corpo.
- Coerenza tra limiti client e regole del backend, cambio giorno, reset e consumo tentativi/vite.
- Uso effettivo degli artefatti nel finale; un artefatto mostrato nell'hub non dimostra un effetto giocabile finale.

## Verifiche eseguite

| Verifica | Esito |
| --- | --- |
| `npm run build` | Superata; 136 moduli, JS principale circa 770 kB minificati / 208 kB gzip; warning dimensione chunk e tempi plugin |
| `npm run lint` | Superata, exit code 0 |
| Browser/end-to-end | Non eseguiti |
| Supabase remoto e invio email | Non eseguiti |

## Sequenza di lavoro suggerita

1. Rendere riproducibile il backend e confermare il contratto di snapshot/archivi.
2. Collaudare l'intero percorso delle tre sale con un profilo di test, inclusi refresh e recupero errori.
3. Decidere il perimetro finale: altre due sale, corridoio, effetti degli artefatti e premi mancanti.
4. Implementare quel perimetro aggiornando qui stato, evidenze e verifiche.
5. Ottimizzare caricamento e manutenzione dopo aver stabilizzato i flussi.

Per aggiornare questo documento usare stati espliciti: **previsto**, **implementato**, **verificato localmente**, **verificato con servizi**. Indicare sempre revisione/data e cosa è stato realmente provato.
