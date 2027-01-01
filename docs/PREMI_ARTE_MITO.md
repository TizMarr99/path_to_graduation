# Premi di Arte, Mitologia e Letteratura

Ogni viaggio è un regalo indipendente. La cartolina si gira già nel risultato della prova che fa raggiungere la soglia della materia. Il fronte mostra la veduta della città e il retro contiene un messaggio per Francesca. **Le tue mete** raccoglie le cartoline conquistate a `/mete`, dalla mappa e dal riepilogo finale. Le prove degli Enigmi contribuiscono al risultato globale perché mescolano le materie.

| Materia | Premio | Zone | Soglia |
| --- | --- | --- | --- |
| Arte | Roma, a caccia di Caravaggio | Lo sguardo, La galleria | 5/7 |
| Mitologia | Napoli, sulle tracce della sirena | Gli dèi, Le storie | 4/6 |
| Letteratura | Firenze, a passeggio con Dante | La biblioteca, Il viaggio di Dante | 2/3 |
| Esito globale | Filo di Arianna | Tutte | 14/18 |

Le soglie dei viaggi sono due terzi dei gruppi della materia, arrotondati per eccesso. La soglia globale resta al 75% dei gruppi con peso uguale. La quattordicesima prova superata rivela il Filo e illumina il portale della sala nell’hub. Si possono completare le prove rimaste. I premi si ricavano dai risultati delle prove salvate e il riepilogo definitivo resta consultabile dall’archivio. Il prototipo da 20 giochi sopravvive nei soli archivi già salvati.

Le [illustrazioni delle cartoline](../public/arte-mito/cartoline/) sono state generate con ImageGen come litografie italiane da viaggio, senza scritte. Napoli alterna il golfo al rilievo di Partenope, Roma mostra il Colosseo in chiaroscuro e Firenze accosta la cupola del Duomo a un libro aperto. Testi, cornice e francobollo sono nell’interfaccia, così il retro si legge anche da telefono.

Il medaglione in [PNG trasparente](../public/arte-mito/sala/filo-di-arianna.png) è stato generato con ImageGen. Soggetto del prompt, un medaglione greco di bronzo con labirinto inciso e filo di lana rosso avvolto attorno al bordo, isolato su fondo trasparente.

## Invio della mail

La mail del Filo parte appena Supabase conferma il salvataggio della quattordicesima prova superata. Il server controlla la sessione salvata o il suo riepilogo definitivo e usa l’indirizzo del profilo o l’override `TEST_EMAIL`. Il link **Rivedi le tue mete** apre `/mete`, anche dopo il login da un altro dispositivo. Le cartoline restano nel gioco e diventano visibili nel link man mano che si conquistano. Gli archivi creati prima dell’introduzione dei premi non attivano invii retroattivi.

L’invio del Filo è previsto una volta per profilo, con la chiave di tracking `arte_mito_premi`. Quando il salvataggio contiene la conferma di invio, il gioco apre la raccolta senza richiedere un’altra mail. La chiave di idempotenza Resend consente il recupero se l’invio è accettato prima che il tracking venga scritto. La migration è applicata su Supabase Test e produzione. `VITE_BASE_URL` indica il sito da aprire dalla mail. Per la configurazione del mittente e del destinatario, vedere [Configurazione email](CONFIGURAZIONE.md#email).

## Clip audio

Clip CC0 ricavate dalle anteprime ad alta qualità con il [download di anteprime documentato da Freesound](https://freesound.org/docs/api/overview.html#downloading-sounds). I file sono in `public/arte-mito/audio/`.

| File | Durata | Uso | Fonte |
| --- | ---: | --- | --- |
| `errore-minosse.mp3` | 1,84 s | Collegato al feedback d’errore della sala | [Stone door close · patchytherat](https://freesound.org/people/patchytherat/sounds/530987/) |
| `rintocco-arianna.mp3` | 2,24 s | Collegato alla prima rivelazione del Filo con audio attivo | [Bell ringing once · Fenodyrie](https://freesound.org/people/Fenodyrie/sounds/583949/) |
| `respiro-minotauro.mp3` | 2,70 s | Incontro col Minotauro nel Filo di Arianna | [hfoon · harleto](https://freesound.org/people/harleto/sounds/202073/) |
| `vento-inferno.ogg` | 20,00 s | Loop con dissolvenza nella giunzione, dopo il preludio di Liszt | [Subterranean Howling Wind Loop · KolbyRFX](https://freesound.org/people/KolbyRFX/sounds/852822/) |
| `scafo-ulisse.mp3` | 10,00 s | Arrivo di Ulisse nella soluzione della Tela del ritorno | [ship_creak · Walter_Odington](https://freesound.org/people/Walter_Odington/sounds/31574/) |

Lo [scatto delle lampade](../public/arte-mito/lo-sguardo/ombre/s-03.wav) è collegato alle Ombre rubate.

## Colonna sonora

Le copie di gioco sono in `src/assets/arte-mito/` e `public/arte-mito/audio/`. Le tracce dedicate prendono il posto del sottofondo durante la prova. Il preludio di Liszt suona una volta, poi il vento continua in loop. Il comando della musica e la mappa possono mettere in pausa la sequenza, che riprende dallo stesso punto. I [crediti audio](../public/arte-mito/crediti-audio.txt) sono accessibili dalla mappa.

| Quando | File e durata | Brano e fonte |
| --- | --- | --- |
| Atrio, mappa e prove senza brano dedicato | `buckley-dragons-lullaby.mp3` · loop di 1:48 | *A Dragon’s Lullaby*, Scott Buckley, remaster 2023, CC BY 4.0. [Pagina dell’autore](https://www.scottbuckley.com.au/library/a-dragons-lullaby-2023/) |
| Dentro l’opera e Gabinetto delle illusioni | `satie-gymnopedie-1.mp3` | *Gymnopédie n. 1*, Erik Satie, registrazione di Teknopazzo, CC0. [Registrazione originale](https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg) |
| Labirinti di Orfeo, Perseo e Teseo | `filo.mp3` (87 s), `filo-perseo.mp3` e `filo-teseo.mp3` (77 s ciascuno) | Originali strumentali generati per il progetto con Sound, dissolvenze e pause incluse. |
| Annodamento | `filo-nodo.mp3` (1,3 s) | Effetto originale generato con Sound. |
| Archivio · precedente musica di Orfeo | `gluck-danza-spiriti-beati.mp3` · loop di 1:07 | *Danza degli spiriti beati*, Christoph Willibald Gluck, esecuzione sintetizzata per sei flauti dolci di David Edward Kemp, CC BY 4.0. [IMSLP #664614](https://imslp.org/wiki/File:PMLP703785-Danse_Elysees_-_Score.mp3) |
| Ingresso nella Discesa nell’Inferno | `liszt-dante.mp3` · 27 s | *Après une lecture du Dante*, Franz Liszt, registrazione di Roberto Poli, OnClassical, CC BY-SA 3.0. [IMSLP #77127](https://imslp.org/wiki/File:PMLP09970-onclassical_poli_liszt_annees_de_pelerinage_ii_7.mp3) |

## Verifica

Verifica della colonna sonora in Chrome con un banco di prova locale e i file reali. Confermati i brani selezionati per i giochi, il passaggio da Liszt al vento in loop e la ripresa del vento dopo la pausa.

Build, lint e 52 test Node superati. I test coprono le soglie del catalogo, la raccolta durante e dopo la partita e la richiesta email con servizi simulati.

Con un profilo fittizio su Supabase Test e Chrome a 360 px sono stati verificati lo sblocco dal portale, il salvataggio dell’ultima tappa della Tela e la ripresa dopo il ricaricamento. Da 13 a 14 esiti corretti la Tela ha rivelato Napoli e il Filo subito, con una sola richiesta email dopo la conferma del salvataggio. Gli altri esiti sono stati precompilati per il collaudo. Supabase ha conservato un archivio con tutti i 18 esiti e le tre mete. Sulla Preview Vercel, il link `/mete` ha portato alla raccolta dopo il login e la sala ha riaperto il riepilogo archiviato.

Per la consegna si è usato l’handler in locale, con il profilo salvato su Supabase Test e Resend reale. Una sola mail di prova è arrivata in Gmail ed è stata registrata su Supabase Test tramite la RPC di tracking. La Preview usa Supabase Test e manca delle chiavi server per inviare direttamente. In produzione `TEST_EMAIL` risulta vuota in Vercel.
