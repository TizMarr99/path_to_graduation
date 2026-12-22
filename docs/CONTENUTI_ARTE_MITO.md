# Arte, Mitologia e Letteratura — prossima fase editoriale

Branch `codex/arte-mito-giochi`. La struttura dei giochi è stata concordata: 7 zone, 20 prove indipendenti e 83 round ed elementi. La soglia attuale è 15/20; le ricompense e i costi saranno definiti nella fase di rifinitura.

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
| Le cronache di Omero | 4 | 3/4 | Classificazione di sei eroi, due quesiti sull'Iliade e riordino di quattro incontri dell'Odissea. Domande approvate; eventuali illustrazioni nella fase visiva. |
| **La biblioteca** — Opere e autori | 4 | 3/4 | Due estratti di poesia per indovinare il titolo, due titoli di poesia/prosa per indovinare l'autore; nomi, titoli, fonti e alias. |
| Completa il passo | 4 | 3/4 | Quattro estratti autentici, lacuna da completare, soluzione, varianti ammesse e fonte. |
| **Il viaggio di Dante** — Geografia e contrappasso | 4 | 3/4 | Due quesiti sulle collocazioni dei personaggi (cerchi, cornici, cieli), due sulle pene. I contenuti già presenti sono autentici e vanno rivisti editorialmente. |
| Dai versi al personaggio | 3 | 2/3 | Un estratto per cantica, risposta aperta con nome e alias. Già presenti Cavalcante, Oderisi e Cacciaguida con riferimenti. |
| Episodi | 3 | 2/3 | Un episodio per cantica, quattro passaggi indipendenti da riordinare secondo il testo. Già presenti scene da Inferno XXII, Purgatorio XXII e Paradiso XXVI. Evitare sequenze risolvibili solo per logica o per marcatori temporali. |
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

## La galleria — prossima zona da definire

Restano da concordare le quattro prove della Galleria e le zone successive. Le illustrazioni schematiche attuali servono da riferimento per le meccaniche. Per Dante, consultare anche i riferimenti ai canti in [PASSAGGIO_ARTE_MITO.md](PASSAGGIO_ARTE_MITO.md).

## Prompt per riprendere nella prossima chat

> Continuiamo sul branch `codex/arte-mito-giochi` del progetto La Mostra delle Ombre Illuminate. Leggi `AGENTS.md`, `README.md`, `docs/README.md`, `docs/STATO_PROGETTO.md`, `docs/PASSAGGIO_ARTE_MITO.md` e questo documento. La struttura di Arte, Mitologia e Letteratura comprende 20 prove, soglia 15/20, e il collaudo automatico preliminare è superato. Le nove domande di Lo sguardo e i quattro round di Le cronache di Omero sono approvati. Francesca è la ragazza dell'autore e la destinataria del gioco. Ripartiamo dalla Galleria. Definiamo insieme domande e soluzioni, zona per zona, e prepariamo un inventario unico dei media alla fine della selezione. Il design, l'economia, la narrazione e le rifiniture sono la fase successiva. Mantieni gli ID esistenti e la configurazione concordata, salvo nuove decisioni esplicite.
