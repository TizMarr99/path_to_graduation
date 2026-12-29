# Passare il progetto a una nuova chat

## Arte e mito · ripresa dell’integrazione

Riparti dal ramo `codex/arte-mito-giochi`. Consulta lo [stato del progetto](STATO_PROGETTO.md#arte-mitologia-e-letteratura--giochi-di-fase-2), l’[inventario](MEDIA_ARTE_MITO.md), il [manifest](MEDIA_ARTE_MITO_MANIFEST.json) e la [struttura di riferimento dei 18 giochi](CONTENUTI_ARTE_MITO.md#struttura-di-riferimento). La veduta d’ingresso, la mappa a sette zone e i media delle sfide sono nel repository.

Il Filo di Arianna è già giocabile con i tre labirinti e l’incontro col Minotauro, sul gruppo esistente `am-pezzo-mito`. Virgilio e Minosse hanno ritratti frontali a colori, un’introduzione a due voci e commenti durante le prove. Andrea e Miranda appartengono alla Mostra.

Il catalogo di fase 2 è giocabile da desktop e telefono, con soglia 14/18. Build, lint e 49 test Node sono passati. Le prove in Chromium hanno usato salvataggi simulati. [Verifiche e limiti](STATO_PROGETTO.md#arte-mitologia-e-letteratura--giochi-di-fase-2) · [Salvataggi e regole](GUIDA_SVILUPPO.md#arte-mitologia-e-letteratura)

I viaggi e il Filo si rivelano nel risultato della prova che raggiunge la soglia. Il riepilogo raccoglie i premi alla fine della sala. [Premi, mail e audio](PREMI_ARTE_MITO.md)

- Provare la sala su un telefono reale e calibrare sagome, illusioni e selezione dei dettagli nei dipinti.
- Usare un profilo Supabase di test per verificare sblocco dopo cura-corpo, ripresa di una partita, rivelazione dei premi, conclusione e riapertura dell’archivio.

## Archivio · passaggio editoriale dei quattro giochi

Aprire una nuova chat nella stessa copia locale del branch `codex/arte-mito-giochi`. Il [piano editoriale](CONTENUTI_ARTE_MITO.md#struttura-di-riferimento) prevale sul prototipo e sulle sezioni archiviate. Le decisioni approvate sono già nel repository. La chat precedente e i suoi file temporanei non sono necessari.

### Prompt per la nuova chat

> Riprendiamo la fase 2 editoriale di Arte, Mitologia e Letteratura. Leggi AGENTS.md, README.md, docs/README.md, docs/STATO_PROGETTO.md e la lista dei quattro giochi in docs/CONTESTO_CHAT.md. Usa le rispettive sezioni attive di docs/CONTENUTI_ARTE_MITO.md e i criteri di «Come proseguire». Controlla il branch e lo stato Git. Per ora lavoriamo solo su gioco e quiz, senza implementare o produrre asset.
>
> La progettazione editoriale dei quattro giochi è chiusa. Per la revisione complessiva valuta la durata e la difficoltà dei 18 giochi previsti. Distingui sempre le decisioni approvate dalle verifiche rinviate ai media reali.

**Anteprime facoltative sulla macchina originale.** Nella cartella locale `~/.codex/visualizations/2026/12/24/01a2a7b9-7668-7842-921f-35c71199ae2b/` sono disponibili `filo-di-arianna.html` e `ombre-rubate.html`. Consultarle per recuperare l’idea visiva prima di proporre i quiz. Le regole aggiornate nel piano prevalgono sulle demo. La precedente Sentenza di Minosse è stata scartata. I file non sono versionati.

**Verifiche della revisione editoriale locale successiva a `bfb9baa`.** Modificati solo il piano, questo passaggio, lo stato e l’indice dei documenti. Build e lint riusciti, 40 test superati. Avviso Vite sulle dimensioni del bundle. Le nuove prove restano da implementare e collaudare.

### Ordine di lavoro consigliato

1. **[Il filo di Arianna](CONTENUTI_ARTE_MITO.md#il-filo-di-arianna).** Approvati i quesiti di Orfeo ed Euridice, Perseo e Medusa, Teseo e Arianna. Soglia indicativa 2/3. Disegnare per ciascuno uno schema leggibile con ingresso, bivi, simboli, distrattori e uscita. Verificare che esista un percorso corretto senza incroci e che la geometria da sola non sveli la risposta. Riavvolgimento libero e conferma unica.
2. **[La tela del ritorno](CONTENUTI_ARTE_MITO.md#la-tela-del-ritorno).** Chiusa la progettazione editoriale. Sei quesiti con riconoscimento implicito, poi sei collocamenti sulla rotta numerata. Conferma unica, 9/12 con almeno quattro risposte esatte. Restano alias e collaudo sui media.
3. **[La discesa nell’Inferno](CONTENUTI_ARTE_MITO.md#la-discesa-nellinferno).** Progettazione editoriale chiusa. Cerchi II, III, VIII e IX, tre risposte per scena, contrappasso integrato e conferma unica. Servono almeno 3/4 cerchi, 3/4 personaggi e 8/12 totali. Nessun minimo sul contrappasso.
4. **[Le ombre rubate](CONTENUTI_ARTE_MITO.md#le-ombre-rubate).** Discobolo e Pensatore. Approvato un solo tour automatico di 5 secondi per opera, con quattro luci da 1,25 secondi e fino a due viste riacquistabili per round. Titoli e varianti registrati nel piano. Soglia approvata di 2/2, da collaudare sulle sagome reali senza aiuti.

**Criterio di chiusura.** Per ciascun gioco lasciare un esempio giocabile, contenuti e chiavi di risposta, regole di errore e conferma, necessità visive su telefono e dubbi da provare sui media. Per Francesca puntare a difficoltà intermedia. Accettare risposte aperte solo per nomi o termini con varianti enumerabili. Evitare combinazioni indovinabili contando parole ripetute. Soglia di sala, prezzi, lanterna e taratura delle illusioni possono aspettare. Non aggiungere giochi o zone.

**Già chiuso.** Nel Gabinetto delle illusioni «Ho trovato l’illusione» blocca la vista prima delle quattro opzioni. Si convalidano insieme parametri e scelta, con due tentativi. Mancano ancora i testi delle alternative di riconoscimento, da preparare nella rifinitura dei quiz. La meccanica è decisa.

## Decisioni già registrate

Per Arte, Mitologia e Letteratura sul branch `codex/arte-mito-giochi` la [fase 2 editoriale](CONTENUTI_ARTE_MITO.md) prevede 6 zone, 17 giochi e 64 posti oltre a Dante. Il 24 dicembre 2026 è stata scelta [La discesa nell’Inferno](CONTENUTI_ARTE_MITO.md#la-discesa-nellinferno) per la settima zona. Un solo round con quattro cerchi esplorabili sostituirà le tre prove di Dante. Il piano prevede 18 giochi e 65 elementi. Il prototipo conserva i 20 giochi precedenti con 83 elementi. Valutare la durata complessiva dopo la chiusura dei quattro giochi.

Il 24 dicembre 2026 è stata approvata [La tela del ritorno](CONTENUTI_ARTE_MITO.md#la-tela-del-ritorno) come gioco autonomo. Per l’Odissea si riconoscono e si ordinano sul telaio le stesse sei scene. Soglia registrata nel piano, resa della mappa da collaudare. Solo sostituzioni o integrazioni a parità di domande e zone.

Approvato [Il laboratorio di restauro](CONTENUTI_ARTE_MITO.md#il-laboratorio-di-restauro) al posto dei ritagli. Confermate La danza e La camera di Vincent. R3 assegnato ad Amore e Psiche di Canova. Preparare il dupe prima di frammentare le due versioni e scartare i doppioni. D4 eliminato. Privilegiare la resa e la fluidità rispetto alle assegnazioni precedenti. Presentare un gioco per volta e al massimo due opere.

Tagli approvati il 24 dicembre 2026. Ritirati Le cronache di Omero (Iliade) e Timeline delle opere, Dupe ridotto a quattro confronti. La tela del ritorno resta indipendente. Cultura generale scende a nove quesiti senza Brunelleschi, Eco e Lodovico. Opera e museo confluisce nel [Cartellino sabotato](CONTENUTI_ARTE_MITO.md#il-cartellino-sabotato) con cinque opere. Confermate Nascita di Venere e Scuola di Atene. Prima si individuano i cinque errori, poi si correggono con quattro opzioni per opera. Soglia 7/10.

Approvata la meccanica del [Filo di Arianna](CONTENUTI_ARTE_MITO.md#il-filo-di-arianna). Calibrare la difficoltà quando si scrivono i quiz, prima dell’implementazione. Approvati i quesiti di Orfeo ed Euridice, Perseo e Medusa, Teseo e Arianna. Soglia indicativa 2/3. I tre labirinti sostituiscono i quattro round del Pezzo mancante del mito.

Approvato [Il gabinetto delle illusioni](CONTENUTI_ARTE_MITO.md#il-gabinetto-delle-illusioni) come gioco autonomo. Holbein, Arcimboldo e Dalí, 4/6 con vista e figura convalidate insieme prima della seconda domanda. Da tarare le tolleranze. Dentro l’opera conserva Seurat.

Definiti i cinque cartellini, le alternative di Legami divini e le sequenze di Enigmi per immagini. In Miti nei dipinti Fetonte di Rubens sostituisce Orfeo di Corot. Rinviare la taratura della lanterna.

Approvati [Enigmi per immagini](CONTENUTI_ARTE_MITO.md#enigmi-per-immagini) al posto di Arte e miti in emoji. Due disegni su carta (Munch e Magritte) e due miti in emoji (Icaro e Prometeo), soglia 3/4.

Approvate [Le ombre rubate](CONTENUTI_ARTE_MITO.md#le-ombre-rubate) a chiusura di Lo sguardo. Discobolo e Pensatore, senza la prospettiva più famosa. La sequenza automatica approvata sostituisce le accensioni manuali della vecchia anteprima.

## Coding agent con accesso al repository

Copiare questo prompt e sostituire il compito finale:

```text
Stiamo lavorando a La Mostra delle Ombre Illuminate, web game narrativo React/Vite
per un regalo di laurea personale, pensato per la ragazza dell’autore.
Prevedi che l’admin possa correggere una domanda e far rigiocare una prova. Leggi AGENTS.md, README.md, docs/README.md e
docs/STATO_PROGETTO.md, poi i documenti e i file pertinenti al compito.

Controlla git status: possono esserci modifiche locali da preservare.
I contenuti attuali sono in src/data/categories/, non nel vecchio categories.json.
Il progresso usa Supabase; localStorage conserva codice e preferenze.
Le sale caricate sono musica, serie-film, cura-corpo e arte-mito-letteratura. Non confondere il design
storico con funzioni già implementate. Il backend completo non è versionato.

Prima di modificare, identifica il flusso coinvolto e i contratti da mantenere.
Completa il compito e verifica con i controlli appropriati; aggiorna la
documentazione se cambia il comportamento. Nel resoconto distingui ciò che hai
implementato, provato localmente e verificato con servizi esterni.

Compito: [descrivere obiettivo, comportamento atteso e vincoli].
```

## ChatGPT o altro modello senza accesso ai file

Un modello non può analizzare il repository dai soli nomi dei file. Fornire prima `README.md` e la cartella `docs/` corrente; aggiungere poi il codice pertinente. Escludere `.env.local`, `.git`, `node_modules`, `dist`, codici personali e dump di progresso con dati reali. Non serve caricare tutto `public/` per un'analisi di logica; fornire gli asset specifici solo quando necessari.

| Tema | File da aggiungere al pacchetto documentale |
| --- | --- |
| Nuovo contenuto | JSON della sala, `challenge.d.ts`, `challengeData.js`, template del tipo |
| Nuovo tipo di sfida | File precedenti + `challengeRegistry.js`, `challengeDraftState.js`, `answerNormalization.js`, `useChallengeSession.js` |
| Salvataggi | `usePlayerState.js`, `playerStateSnapshot.js`, `supabaseGameApi.js`, migration e schema remoto anonimizzato se disponibile |
| Vittoria/premi | JSON sala, `challengeRewards.js`, `PlayPage.jsx`, modale vittoria |
| Email | Handler interessato, `emailApi.js`, `PrizeEmailNotice.jsx`; solo nomi delle variabili |
| Hub/transizioni | `ShadowHallPage.jsx`, `BridgePage.jsx`, `roomTransitions.js`, JSON delle sale coinvolte |

Prompt per analisi esterna:

```text
Analizza il progetto sulla base dei documenti e file allegati.
La documentazione fotografa il workspace del 24 ottobre 2026 e può includere
modifiche non committate. Se il codice allegato è diverso, segnala il conflitto.
Distingui sempre: presente nel codice, intenzione di design, ipotesi e verifica
mancante. Non assumere che Supabase/Resend siano configurati o che le sole
migration allegate ricreino il backend completo.

Obiettivo: [cosa voglio implementare/capire].
Indica file da modificare, dipendenze, impatto sui salvataggi, verifiche e
informazioni mancanti. Chiedi solo i file strettamente necessari che non hai.
```

## Chiusura di una sessione

Per rendere utile la chat successiva aggiornare `STATO_PROGETTO.md` e lasciare un passaggio di consegne con: obiettivo, modifiche effettuate, file coinvolti, verifiche ed esiti, parti incomplete, decisioni aperte e prossimo passo concreto. Aggiungere commit/revisione se esiste, oppure indicare esplicitamente che il lavoro è solo locale. Non copiare credenziali o codici di accesso nel riepilogo.
