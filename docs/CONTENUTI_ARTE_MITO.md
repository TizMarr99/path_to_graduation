# Arte, Mitologia e Letteratura — prossima fase editoriale

Branch `codex/arte-mito-giochi`. La struttura editoriale concordata prevede 7 zone, 20 prove indipendenti e 85 round ed elementi (83 nel prototipo attuale, prima della revisione della Biblioteca). La soglia è 15/20; le ricompense e i costi saranno definiti nella fase di rifinitura.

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
| Legami divini | 3 | 2/3 | Tre domande testuali a scelta multipla sulle relazioni tra dèi, eroi e semidei. Sostituisce la prova delle coppie di simboli; variazione da recepire nel catalogo durante l'inserimento dei contenuti. |
| **Le storie** — Il pezzo mancante del mito | 4 | 3/4 | Quattro brevi sequenze narrative con un evento mancante, quattro risposte plausibili e spiegazione. Testuale. |
| Indovina il mito | 3 | 2/3 | Tre miti, tre indizi progressivi ciascuno, risposta aperta con alias, nessuna penalità per la rivelazione. |
| Miti nei dipinti | 3 | 2/3 | Tre riproduzioni artistiche raffiguranti miti, soluzioni e alias per figura o mito riconoscibile. |
| Le cronache di Omero | 4 | 3/4 | Classificazione di sei eroi, due quesiti sull'Iliade e riordino di quattro incontri dell'Odissea. Domande approvate; eventuali illustrazioni nella fase visiva. |
| **La biblioteca** — Tra i versi | 6 | 4/6 | Tre estratti di poesia per indovinare il titolo e tre passi da completare. Testuale. |
| Di chi è quest'opera? | 4 | 3/4 | Quattro titoli per indovinare l'autore. Testuale. |
| **Il viaggio di Dante** — Geografia e contrappasso | 4 | 3/4 | Due quesiti sulle collocazioni dei personaggi, due sulle pene. Domande riviste e approvate. |
| Dai versi al personaggio | 3 | 2/3 | Un estratto per cantica, risposta aperta con nome e alias: Ulisse, Oderisi e Cacciaguida. |
| Episodi | 3 | 2/3 | Un episodio per cantica, quattro passaggi da riordinare secondo il testo: Paolo e Francesca, Casella e la visione di Dio. |
| **Gli enigmi** — Arte e miti in emoji | 4 | 3/4 | Due opere e due miti, combinazioni di emoji, soluzione e alias. |
| Cultura generale | 10 | 7/10 | Due domande visive con quattro opere come opzioni, due aperte da immagine, due sui fenomeni spiegati dai miti, due autonome di arte/mitologia e due letterarie (una aperta, una a scelta multipla). Raccogliere immagini e soluzioni per i quattro quesiti visivi. |

## Criterio editoriale

Il riferimento è una giocatrice che ha studiato storia dell'arte al liceo e mantiene un interesse personale per la materia. Privilegiare opere iconiche e domande di difficoltà intermedia, con qualche round più impegnativo. L'inventario complessivo dei media, con fonti, diritti, nomi dei file e trasformazioni definitive, sarà preparato dopo l'approvazione delle domande di tutte le zone.

Il repertorio di partenza indicato dall'autore comprende Michelangelo (David, Creazione di Adamo, Pietà), Leonardo (Gioconda, Ultima Cena, Uomo vitruviano), Caravaggio (Canestra di frutta, Vocazione di san Matteo), Bernini (Apollo e Dafne, Estasi di santa Teresa), Canova (Amore e Psiche), Botticelli (Nascita di Venere, Primavera), Picasso (Guernica, Les Demoiselles d'Avignon), Van Gogh (Notte stellata, Girasoli, La camera di Vincent), Monet (Impressione, levar del sole, Ninfee), Dalí (La persistenza della memoria), Munch (L'urlo), Magritte (Il figlio dell'uomo, Il tradimento delle immagini), Klimt (Il bacio), Warhol (Marilyn Monroe, Campbell's Soup Cans), Rodin (Il pensatore), Degas (La scuola di danza), Goya (Il 3 maggio 1808), Manet (Colazione sull'erba), Raffaello (La scuola di Atene), Vermeer (Ragazza con l'orecchino di perla), Delacroix (La Libertà che guida il popolo), Géricault (La zattera della Medusa), Pellizza da Volpedo (Il Quarto Stato), Hayez (Il bacio), Seurat (Una domenica pomeriggio all'isola della Grande Jatte), Matisse (La danza) e il Laocoonte.

Tra le opere aggiuntive proposte dall'autore figurano Venere di Milo, Nike di Samotracia, Discobolo, David di Donatello, Mosè di Michelangelo, Il ratto di Proserpina, Il viandante sul mare di nebbia, Il giardino delle delizie, American Gothic e Nighthawks. Il repertorio è modificabile in base alle esigenze dei quiz.

## Lo sguardo — domande approvate

### Dupe o originale (2/3)

Consegna: «Quale delle due immagini riproduce il dipinto originale?». Una sola modifica localizzata per opera, mantenendo stile, composizione, luci e ombre della riproduzione. Il lato corretto verrà assegnato durante l'inserimento dei contenuti.

| Round | Opera | Originale | Dupe |
| --- | --- | --- | --- |
| D1 | Il bacio — Francesco Hayez (versione di Brera, 1859) | Abito azzurro della donna | Abito rosa antico |
| D2 | American Gothic — Grant Wood | Forcone a tre punte | Forcone a quattro punte |
| D3 | Primavera — Sandro Botticelli | Mantello rosso di Mercurio, all'estrema sinistra | Mantello verde scuro |

### Dal ritaglio all’opera (2/3)

Consegna: «A quale opera appartiene questo particolare?». Risposta aperta e riproduzione intera dopo la conferma.

| Round | Soluzione | Particolare da mostrare | Varianti del titolo |
| --- | --- | --- | --- |
| R1 | Notte stellata — Vincent van Gogh | Cipresso e parte del cielo | La notte stellata, Notte stellata, The Starry Night |
| R2 | Il bacio — Gustav Klimt | Mani degli amanti e decorazioni dorate | Il bacio, Bacio, The Kiss, Der Kuss |
| R3 | Guernica — Pablo Picasso | Testa del cavallo | Guernica |

### Cosa manca nel quadro? (2/3)

| Round | Opera | Dettaglio nascosto | Opzioni | Soluzione |
| --- | --- | --- | --- | --- |
| M1 | Il 3 maggio 1808 — Francisco Goya | Oggetto a terra tra i soldati e i condannati | Una torcia; una lanterna; un fucile abbandonato; un barile | Una lanterna |
| M2 | La Libertà che guida il popolo — Eugène Delacroix | Copricapo della figura femminile centrale | Una corona d'alloro; una fascia tricolore; un berretto frigio; un cappello a tricorno | Un berretto frigio |
| M3 | La persistenza della memoria — Salvador Dalí | Insetti sull'orologio chiuso in basso a sinistra | Mosche; scarabei; ragni; formiche | Formiche |

Le nove domande sono state approvate dall'autore. La dimensione dei ritagli e delle coperture sarà verificata quando si prepareranno le immagini effettive.

## Le storie — Le cronache di Omero (approvata)

Francesca, destinataria del gioco, ama anche l'epica greca. La ventesima prova è dedicata ai due poemi omerici e privilegia personaggi ed episodi centrali, con quattro round a validazione deterministica e soglia 3/4.

| Round | Interazione | Soluzione |
| --- | --- | --- |
| Achei contro Troiani | Assegnare sei carte personaggio a uno dei due schieramenti, almeno cinque corrette. | Achei: Achille, Menelao, Ulisse. Troiani: Ettore, Paride, Enea. |
| L'ira di Achille | Quale decisione di Agamennone provoca il ritiro di Achille? Quattro opzioni. | Sottrarre Briseide ad Achille (Iliade I). |
| La morte di Patroclo | Quale divinità interviene contro Patroclo prima che Ettore lo uccida? Quattro opzioni. | Apollo (Iliade XVI). |
| Il viaggio di Ulisse | Riordinare quattro incontri durante il viaggio verso Itaca. | Polifemo → Circe → Sirene → Calipso (Odissea IX, X, XII). |

La prova è già inserita nel catalogo; nessun media è indispensabile alle meccaniche. Durante la fase visiva si potrà valutare una rappresentazione illustrata delle peregrinazioni.

## La galleria — domande approvate

### Opera e museo (4/6)

Destinazioni: Louvre, Uffizi, Galleria dell'Accademia di Firenze, Musei Vaticani.

| Round | Opera | Collocazione corretta |
| --- | --- | --- |
| O1 | Gioconda — Leonardo da Vinci | Louvre |
| O2 | Nike di Samotracia | Louvre |
| O3 | Nascita di Venere — Sandro Botticelli | Uffizi |
| O4 | David — Michelangelo | Galleria dell'Accademia di Firenze |
| O5 | Creazione di Adamo — Michelangelo | Musei Vaticani, Cappella Sistina |
| O6 | La scuola di Atene — Raffaello | Musei Vaticani, Stanze di Raffaello |

### Timeline delle opere (4/6)

Riordinare dalla più antica alla più recente. Le date compaiono nel feedback.

| Ordine corretto | Opera | Artista | Datazione |
| --- | --- | --- | --- |
| 1 | David in bronzo | Donatello | XV secolo, circa 1440 |
| 2 | Vocazione di san Matteo | Caravaggio | 1599-1600 |
| 3 | Amore e Psiche | Antonio Canova | 1787-1793 (gruppo del Louvre) |
| 4 | Impressione, levar del sole | Claude Monet | 1872 |
| 5 | Il Quarto Stato | Giuseppe Pellizza da Volpedo | 1898-1901 |
| 6 | Nighthawks | Edward Hopper | 1942 |

### Artisti e movimenti (4/6)

Mostrare il dipinto nelle prime quattro domande, con il nome dell'opera nella consegna.

| Round | Domanda | Opzioni | Soluzione |
| --- | --- | --- | --- |
| A1 | Chi ha dipinto Canestra di frutta? | Tiziano; Caravaggio; Vermeer; Rembrandt | Caravaggio |
| A2 | Chi ha dipinto Il viandante sul mare di nebbia? | Turner; Goya; Friedrich; Géricault | Friedrich |
| A3 | A quale movimento appartiene Una domenica pomeriggio all'isola della Grande Jatte? | Impressionismo; Neoimpressionismo (Puntinismo); Espressionismo; Fauvismo | Neoimpressionismo (Puntinismo) |
| A4 | A quale movimento appartiene Il figlio dell'uomo? | Dadaismo; Cubismo; Futurismo; Surrealismo | Surrealismo |
| A5 | A quale movimento è associato Henri Matisse? | Fauvismo; Realismo; Cubismo; Surrealismo | Fauvismo |
| A6 | A quale movimento è associato Andy Warhol? | Dadaismo; Pop Art; Espressionismo astratto; Arte povera | Pop Art |

### Il cartellino sabotato (3/3)

Tre opere sulla stessa schermata. Il giocatore seleziona il campo errato di ciascun cartellino.

| Round | Opera mostrata | Titolo esposto | Autore esposto | Museo esposto | Errore e correzione |
| --- | --- | --- | --- | --- | --- |
| C1 | La zattera della Medusa | La barca di Dante | Théodore Géricault | Louvre | Titolo → La zattera della Medusa |
| C2 | La scuola di danza (versione del Musée d'Orsay) | La scuola di danza | Édouard Manet | Musée d'Orsay | Autore → Edgar Degas |
| C3 | Il ratto di Proserpina | Il ratto di Proserpina | Gian Lorenzo Bernini | Uffizi | Museo → Galleria Borghese, Roma |

## Gli dèi — domande approvate

### Un dio, due nomi (3/4)

Mostrare una rappresentazione artistica per round. Richiedere sia il nome greco sia quello romano.

| Round | Iconografia visibile | Nome greco | Nome romano | Alias |
| --- | --- | --- | --- | --- |
| N1 | Fulmine e aquila | Zeus | Giove | Jupiter |
| N2 | Elmo, scudo ed egida | Atena | Minerva | Athena |
| N3 | Arco, faretra e cervo | Artemide | Diana | Artemis |
| N4 | Sandali alati e caduceo | Ermes | Mercurio | Hermes, Mercury |

### Legami divini (2/3)

Sostituisce Gli dèi hanno perso i loro oggetti per diversificare le interazioni. Tre round testuali, quattro opzioni, una corretta.

| Round | Domanda | Opzioni | Soluzione |
| --- | --- | --- | --- |
| L1 | Chi sono i genitori di Perseo? | Zeus e Danae; Zeus e Alcmena; Poseidone e Danae; Apollo e Leto | Zeus e Danae |
| L2 | Quale coppia di divinità è composta da fratelli gemelli? | Atena ed Ermes; Apollo e Artemide; Ares e Afrodite; Eros e Dioniso | Apollo e Artemide |
| L3 | Da quale divinità discende Enea per parte materna? | Era; Demetra; Afrodite; Atena | Afrodite |

## Le storie — domande approvate

### Il pezzo mancante del mito (3/4)

Completare una sequenza narrativa scegliendo l'evento mancante tra quattro opzioni.

| Round | Sequenza | Opzioni | Soluzione |
| --- | --- | --- | --- |
| P1 — Orfeo ed Euridice | Orfeo scende negli Inferi → Ade gli concede di riportare Euridice in superficie → ? → Euridice scompare per sempre | Orfeo perde la sua lira; Orfeo si volta a guardarla; Euridice beve dal Lete; Caronte impedisce loro il passaggio | Orfeo si volta a guardarla |
| P2 — Teseo e il Minotauro | Teseo arriva a Creta → ? → Entra nel labirinto e uccide il Minotauro → Riesce a ritrovare l'uscita | Dedalo gli consegna una spada magica; Atena gli dona uno scudo; Arianna gli consegna un gomitolo di filo; Ermes gli dona i suoi sandali | Arianna gli consegna un gomitolo di filo |
| P3 — Eracle e l'Idra | Eracle taglia le teste dell'Idra → Le teste ricrescono → ? → Eracle riesce a sconfiggere il mostro | Cosparge le ferite di veleno; Iolao cauterizza i colli con il fuoco; Atena pietrifica il mostro; Eracle soffoca l'Idra con una corda | Iolao cauterizza i colli con il fuoco |
| P4 — Giasone e il vello d'oro | Giasone affronta le prove imposte da Eeta → Raggiunge il bosco sacro dove è custodito il vello → ? → Giasone conquista il vello | Giasone uccide il drago con una lancia; Ermes rende Giasone invisibile; Medea addormenta il drago con le sue arti magiche; Orfeo distrae il drago suonando la lira | Medea addormenta il drago con le sue arti magiche |

### Indovina il mito (2/3)

Tre indizi progressivi senza penalità per la rivelazione, risposta aperta.

| Round | Indizio 1 | Indizio 2 | Indizio 3 | Soluzione e alias |
| --- | --- | --- | --- | --- |
| I1 | Un dono degli dèi si rivela una disgrazia | La curiosità ha conseguenze per tutta l'umanità | Soltanto la speranza rimane nel recipiente | Pandora, vaso di Pandora |
| I2 | Un mortale riesce a ingannare persino la morte | Viene condannato a una fatica eterna | Un masso rotola ogni volta ai piedi della montagna | Sisifo, fatica di Sisifo |
| I3 | Un re ottiene un dono da Dioniso | La sua fortuna diventa rapidamente una maledizione | Tutto ciò che tocca diventa oro | Mida, re Mida, tocco di Mida |

### Miti nei dipinti (2/3)

Mostrare soltanto la riproduzione, senza titolo, autore o didascalia risolutiva. Titolo e autore compaiono dopo la conferma.

| Round | Dipinto | Scena riconoscibile | Soluzione e alias |
| --- | --- | --- | --- |
| T1 | Narciso — attribuito a Caravaggio | Giovane contemplante il proprio riflesso | Narciso, mito di Narciso |
| T2 | Il ratto di Europa — Tiziano | Donna trasportata sul dorso di un toro bianco | Europa, Zeus ed Europa, ratto di Europa, Giove ed Europa |
| T3 | Perseo libera Andromeda — Piero di Cosimo | Eroe che affronta il mostro marino per salvare una fanciulla | Perseo e Andromeda, Andromeda, Perseo, liberazione di Andromeda |

Le cronache di Omero, già approvata e documentata sopra, completa la zona.

## La biblioteca — domande approvate

La nuova configurazione prevede dieci round in due giochi, da recepire nel catalogo durante la fase di inserimento dei contenuti. Il totale editoriale sale da 83 a 85 elementi, con 20 giochi e soglia 15/20.

### Tra i versi (4/6)

Tre risposte aperte sul titolo della poesia, poi tre completamenti di estratti autentici. Nei round sul titolo, autore e titolo compaiono nel feedback.

| Round | Consegna / estratto | Soluzione e alias | Fonte |
| --- | --- | --- | --- |
| B1 — Titolo | Taci. Su le soglie / del bosco non odo / parole che dici / umane; ma odo / parole più nuove | La pioggia nel pineto (Pioggia nel pineto) | [Gabriele D'Annunzio, Alcyone](https://it.wikisource.org/wiki/Alcyone/La_pioggia_nel_pineto) |
| B2 — Titolo | Ritornava una rondine al tetto: / l’uccisero: cadde tra spini: / ella aveva nel becco un insetto: / la cena de’ suoi rondinini. | X Agosto (10 agosto, Dieci agosto) | [Giovanni Pascoli, Myricae](https://it.wikisource.org/wiki/Myricae/Elegie/X_Agosto) |
| B3 — Titolo | La nebbia a gl’irti colli / Piovigginando sale, / E sotto il maestrale / Urla e biancheggia il mar; | San Martino | [Giosuè Carducci, Rime nuove](https://it.wikisource.org/wiki/Rime_nuove/Libro_III/San_Martino) |
| B4 — Completa | e il naufragar m’è dolce __________. | in questo mare | [Giacomo Leopardi, L'infinito](https://it.wikisource.org/wiki/Canti_%28Leopardi_-_Ginzburg%29/L%27infinito) |
| B5 — Completa | Quel ramo del lago di Como, che volge a __________, tra due catene non interrotte di monti… | mezzogiorno | [Alessandro Manzoni, I promessi sposi, capitolo I](https://it.wikisource.org/wiki/Pagina:I_promessi_sposi_(1840).djvu/15) |
| B6 — Completa | Né più mai toccherò le __________ / ove il mio corpo fanciulletto giacque… | sacre sponde | [Ugo Foscolo, A Zacinto](https://it.wikisource.org/wiki/Sonetti_(Foscolo)/A_Zacinto) |

### Di chi è quest'opera? (3/4)

Mostrare soltanto il titolo, richiedere l'autore a risposta aperta. Accettare nome e cognome oppure il solo cognome.

| Round | Opera | Autore |
| --- | --- | --- |
| B7 | Il fu Mattia Pascal | Luigi Pirandello |
| B8 | La coscienza di Zeno | Italo Svevo |
| B9 | I Malavoglia | Giovanni Verga |
| B10 | Il sentiero dei nidi di ragno | Italo Calvino |

## Il viaggio di Dante — domande approvate

Le domande riviste privilegiano episodi e personaggi scolastici. La revisione sarà applicata al catalogo nella fase di inserimento dei contenuti.

### Geografia e contrappasso (3/4)

| Round | Domanda | Soluzione | Distrattori | Riferimenti |
| --- | --- | --- | --- | --- |
| G1 | Dove incontra Dante Farinata degli Uberti e Manfredi? | VI cerchio e Antipurgatorio | VII cerchio e Antipurgatorio; VI cerchio e I cornice; V cerchio e II cornice | Inferno X; Purgatorio III |
| G2 | In quali cieli appaiono Piccarda Donati e San Tommaso d'Aquino? | Luna e Sole | Luna e Venere; Mercurio e Sole; Venere e Marte | Paradiso III e X |
| G3 | Quale pena è riservata a Bertran de Born? | Porta in mano il proprio capo reciso | Pece bollente; cappa di piombo; volto rivolto all'indietro | Inferno XXVIII, vv. 118–142 |
| G4 | Quale pena condivide Tiresia con gli altri indovini? | Ha il volto rivolto all'indietro | È inseguito da cagne nere; è conficcato a testa in giù; è avvolto in una fiamma | Inferno XX, vv. 10–45 |

### Dai versi al personaggio (2/3)

Mostrare cantica ed estratto, richiedere il nome di chi parla.

| Round | Estratto | Soluzione e alias | Fonte |
| --- | --- | --- | --- |
| V1 — Inferno | Considerate la vostra semenza: / fatti non foste a viver come bruti, / ma per seguir virtute e canoscenza. | Ulisse, Odisseo | [Inferno XXVI, vv. 118–120](https://it.wikisource.org/wiki/Divina_Commedia/Inferno/Canto_XXVI) |
| V2 — Purgatorio | Credette Cimabue ne la pintura / tener lo campo, e ora ha Giotto il grido, / sì che la fama di colui è scura. | Oderisi da Gubbio, Oderisi, Oderisi di Gubbio, Oderisi d’Agobbio | [Purgatorio XI, vv. 94–96](https://it.wikisource.org/wiki/Divina_Commedia_(Guerri)/Purgatorio/Canto_XI) |
| V3 — Paradiso | Tu proverai sì come sa di sale / lo pane altrui, e come è duro calle / lo scendere e ’l salir per l’altrui scale. | Cacciaguida, Cacciaguida degli Elisei, Cacciaguida Alighieri | [Paradiso XVII, vv. 58–60](https://it.wikisource.org/wiki/Divina_Commedia/Paradiso/Canto_XVII) |

### Episodi (2/3)

Un punto per ogni sequenza esatta. Presentare ciascuna sequenza in ordine mescolato.

| Round | Ordine corretto | Fonte |
| --- | --- | --- |
| E1 — Inferno, Paolo e Francesca | Le anime si avvicinano a Dante come colombe → Francesca racconta il loro amore e la loro morte → Francesca racconta l'episodio del libro di Lancillotto → Dante sviene sopraffatto dalla pietà | [Inferno V](https://it.wikisource.org/wiki/Divina_Commedia/Inferno/Canto_V) |
| E2 — Purgatorio, l'incontro con Casella | L'angelo nocchiero giunge con le anime → Dante tenta di abbracciare Casella → Casella intona una canzone di Dante → Catone rimprovera le anime e le invita a proseguire | [Purgatorio II](https://it.wikisource.org/wiki/Divina_Commedia/Purgatorio/Canto_II) |
| E3 — Paradiso, la visione di Dio | San Bernardo rivolge la preghiera alla Vergine → Dante contempla tre cerchi di tre colori → Scorge l'immagine umana all'interno di uno dei cerchi → Il desiderio e la volontà di Dante sono mossi dall'amore divino | [Paradiso XXXIII](https://it.wikisource.org/wiki/Divina_Commedia/Paradiso/Canto_XXXIII) |

## Gli enigmi — domande approvate

### Arte e miti in emoji (3/4)

Quattro round a risposta aperta con categoria indicata nella consegna.

| Round | Emoji | Categoria | Soluzione e alias |
| --- | --- | --- | --- |
| EM1 | 😱 🌉 🌅 | Opera | L'urlo, Urlo, Il grido (Edvard Munch) |
| EM2 | 🧍‍♂️ ⭕ ◻️ 📐 | Opera | Uomo vitruviano, L'uomo vitruviano (Leonardo da Vinci) |
| EM3 | 🪶 🕯️ ☀️ 🌊 | Mito | Icaro, Dedalo e Icaro, volo di Icaro, caduta di Icaro |
| EM4 | 🔥 ⛓️ 🦅 ⛰️ | Mito | Prometeo, mito di Prometeo |

### Cultura generale (7/10)

Nei primi due round mostrare quattro riproduzioni senza didascalia. Nei due successivi mostrare la singola riproduzione senza titolo o autore e richiedere una risposta aperta.

| Round | Domanda | Opzioni illustrate o opera mostrata | Soluzione |
| --- | --- | --- | --- |
| CG1 | Quale di queste sculture è opera di Bernini? | Apollo e Dafne; Pietà di Michelangelo; Il pensatore di Rodin; Discobolo | Apollo e Dafne |
| CG2 | Quale di questi dipinti appartiene alla Pop Art? | La danza di Matisse; Les Demoiselles d'Avignon di Picasso; Marilyn Monroe di Warhol; La camera di Vincent | Marilyn Monroe |
| CG3 | Chi ha dipinto quest'opera? | Ragazza con l'orecchino di perla | Johannes Vermeer, Vermeer, Jan Vermeer |
| CG4 | Quale personaggio mitologico è raffigurato in questa scultura? | Laocoonte e i suoi figli | Laocoonte, gruppo del Laocoonte, Laocoonte e i suoi figli |

| Round | Domanda | Opzioni | Soluzione |
| --- | --- | --- | --- |
| CG5 | Quale fenomeno naturale viene spiegato dal mito di Demetra e Persefone? | Maree; alternanza delle stagioni; eclissi; alternanza giorno e notte | Alternanza delle stagioni |
| CG6 | Secondo il mito greco, cosa nacque dal latte di Era mentre allattava Eracle? | L'arcobaleno; la Luna; la Via Lattea; l'aurora | La Via Lattea |
| CG7 | Quale tecnica pittorica utilizzata da Leonardo rende morbidi i contorni e i passaggi tra luce e ombra? | Puntinismo; sfumato; impasto; prospettiva lineare | Sfumato |
| CG8 | Chi riuscì a risolvere l'enigma della Sfinge? | Edipo; Bellerofonte; Teseo; Perseo | Edipo |
| CG9 | In quale opera dieci giovani si rifugiano dalla peste e si raccontano novelle? | Risposta aperta | Decameron, Il Decameron, Decamerone, Il Decamerone |
| CG10 | Chi scrisse l'Orlando furioso? | Torquato Tasso; Ludovico Ariosto; Matteo Maria Boiardo; Niccolò Machiavelli | Ludovico Ariosto |

## Stato della selezione editoriale

Tutte le sette zone e le domande dei venti giochi sono approvate. Il totale editoriale è 85 round ed elementi, con soglia di vittoria della sala 15/20. Su richiesta dell'autore, l'inventario unico dei media è rinviato alla prossima fase. Restano da integrare i contenuti approvati nel catalogo e completare la preparazione dei media, la rifinitura visiva e il collaudo.

## Prompt per riprendere nella prossima chat

> Continuiamo sul branch `codex/arte-mito-giochi` del progetto La Mostra delle Ombre Illuminate. Leggi `AGENTS.md`, `README.md`, `docs/README.md`, `docs/STATO_PROGETTO.md`, `docs/PASSAGGIO_ARTE_MITO.md` e questo documento. Tutte le sette zone di Arte, Mitologia e Letteratura sono approvate editorialmente, per 20 prove, 85 round ed elementi, soglia 15/20. Le domande definitive sono registrate qui. Legami divini, la Biblioteca rivista e le domande riviste di Dante saranno recepiti nel catalogo alla fase di inserimento. Francesca è la ragazza dell'autore e la destinataria del gioco. Alla prossima richiesta dell'autore, ripartiamo dall'inventario unico dei media per tutti i giochi approvati, preparando fonti, diritti e trasformazioni necessarie. Il design, l'economia, la narrazione e le rifiniture sono la fase successiva. Mantieni gli ID esistenti e la configurazione concordata, salvo nuove decisioni esplicite.
