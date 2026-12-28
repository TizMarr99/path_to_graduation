# Premi di Arte, Mitologia e Letteratura

Ogni viaggio è un regalo indipendente. La mappa mostra l’avanzamento per materia e la schermata finale rivela le mete conquistate. Le prove degli Enigmi contribuiscono al risultato globale perché mescolano le materie.

| Materia | Premio | Zone | Soglia su 18 giochi | Soglia nel prototipo |
| --- | --- | --- | --- | --- |
| Arte | Roma, a caccia di Caravaggio | Lo sguardo, La galleria | 5/7 | 5/7 |
| Mitologia | Napoli, sulle tracce della sirena | Gli dèi, Le storie | 4/6 | 4/6 |
| Letteratura | Firenze, a passeggio con Dante | La biblioteca, Il viaggio di Dante | 2/3 | 4/5 |
| Esito globale | Filo di Arianna | Tutte | 14/18 | 15/20 |

Le soglie dei viaggi sono due terzi dei gruppi della materia, arrotondati per eccesso. La soglia globale resta al 75% dei gruppi con peso uguale. Per vincere un viaggio basta superare la relativa soglia. Il Filo è l’artefatto per il superamento della sala, visibile nella galleria delle porte. Il riepilogo del risultato è consultabile dall’archivio. I numeri effettivi vengono salvati insieme all’esito, così un cambio di catalogo non modifica il risultato storico.

Il medaglione in [PNG trasparente](../public/arte-mito/sala/filo-di-arianna.png) è stato generato con ImageGen. Soggetto del prompt, un medaglione greco di bronzo con labirinto inciso e filo di lana rosso avvolto attorno al bordo, isolato su fondo trasparente.

## Invio della mail

Alla fine della sala, dopo il salvataggio, parte un riepilogo se è stato ottenuto almeno un viaggio o il Filo. La mail contiene solo gli esiti ottenuti. Il server li legge dal risultato persistito e usa l’indirizzo del profilo o l’override `TEST_EMAIL`. Gli archivi creati prima dell’introduzione dei premi non attivano invii retroattivi.

Il riepilogo è previsto una volta per profilo, anche dopo la riapertura di una prova da parte dell’admin. L’endpoint conserva la ricevuta e la chiave di idempotenza Resend per consentire il recupero se l’invio è accettato prima che il tracking venga scritto. Applicare la migration di tracking prima del deploy. Per la configurazione del mittente e del destinatario, vedere [Configurazione email](CONFIGURAZIONE.md#email).

## Clip audio

Clip CC0 ricavate dalle anteprime ad alta qualità con il [download di anteprime documentato da Freesound](https://freesound.org/docs/api/overview.html#downloading-sounds). I file sono in `public/arte-mito/audio/`.

| File | Durata | Uso | Fonte |
| --- | ---: | --- | --- |
| `errore-minosse.mp3` | 1,84 s | Collegato al feedback d’errore della sala | [Stone door close · patchytherat](https://freesound.org/people/patchytherat/sounds/530987/) |
| `rintocco-arianna.mp3` | 2,24 s | Collegato alla prima rivelazione del Filo con audio attivo | [Bell ringing once · Fenodyrie](https://freesound.org/people/Fenodyrie/sounds/583949/) |
| `respiro-minotauro.mp3` | 2,70 s | Pronto per l’incontro del Filo di Arianna | [hfoon · harleto](https://freesound.org/people/harleto/sounds/202073/) |
| `vento-inferno.ogg` | 20,00 s | Loop con dissolvenza nella giunzione, pronto per Dante | [Subterranean Howling Wind Loop · KolbyRFX](https://freesound.org/people/KolbyRFX/sounds/852822/) |
| `scafo-ulisse.mp3` | 10,00 s | Pronto per la rivelazione della Tela del ritorno | [ship_creak · Walter_Odington](https://freesound.org/people/Walter_Odington/sounds/31574/) |

Lo [scatto delle lampade](../public/arte-mito/lo-sguardo/ombre/s-03.wav) era già disponibile. L’eventuale scelta musicale è separata dai premi.

## Verifica

Build, lint e 42 test Node superati sul ramo. La prova automatica della mail usa risposte Supabase e Resend simulate. Il collaudo nel browser e la consegna effettiva restano da fare.
