# Premi di Arte, Mitologia e Letteratura

Ogni viaggio è un regalo indipendente. La meta si rivela nel risultato della prova che fa raggiungere la soglia della materia. La mappa conserva le mete conquistate e il riepilogo finale le raccoglie. Le prove degli Enigmi contribuiscono al risultato globale perché mescolano le materie.

| Materia | Premio | Zone | Soglia |
| --- | --- | --- | --- |
| Arte | Roma, a caccia di Caravaggio | Lo sguardo, La galleria | 5/7 |
| Mitologia | Napoli, sulle tracce della sirena | Gli dèi, Le storie | 4/6 |
| Letteratura | Firenze, a passeggio con Dante | La biblioteca, Il viaggio di Dante | 2/3 |
| Esito globale | Filo di Arianna | Tutte | 14/18 |

Le soglie dei viaggi sono due terzi dei gruppi della materia, arrotondati per eccesso. La soglia globale resta al 75% dei gruppi con peso uguale. La quattordicesima prova superata rivela il Filo e illumina il portale della sala nell’hub. Si possono completare le prove rimaste. I premi si ricavano dai risultati delle prove salvate e il riepilogo definitivo resta consultabile dall’archivio. Il prototipo da 20 giochi sopravvive nei soli archivi già salvati.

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
| `respiro-minotauro.mp3` | 2,70 s | Incontro col Minotauro nel Filo di Arianna | [hfoon · harleto](https://freesound.org/people/harleto/sounds/202073/) |
| `vento-inferno.ogg` | 20,00 s | Loop con dissolvenza nella giunzione per Dante, in attesa di Liszt | [Subterranean Howling Wind Loop · KolbyRFX](https://freesound.org/people/KolbyRFX/sounds/852822/) |
| `scafo-ulisse.mp3` | 10,00 s | Arrivo di Ulisse nella soluzione della Tela del ritorno | [ship_creak · Walter_Odington](https://freesound.org/people/Walter_Odington/sounds/31574/) |

Lo [scatto delle lampade](../public/arte-mito/lo-sguardo/ombre/s-03.wav) è collegato alle Ombre rubate.

## Colonna sonora

Inserire eventuali MP3 in `src/assets/arte-mito/` con i nomi indicati. Il gioco usa i file presenti nella build. Le tracce dedicate prendono il posto del sottofondo durante la prova. Satie accompagna provvisoriamente la sala finché non viene fornito Buckley.

| Quando | File | Brano e fonte |
| --- | --- | --- |
| Atrio, mappa e prove senza brano dedicato | `buckley-dragons-lullaby.mp3` | *A Dragon’s Lullaby*, Scott Buckley, remaster 2023, CC BY 4.0. [Pagina dell’autore, MP3 Full Mix](https://www.scottbuckley.com.au/library/a-dragons-lullaby-2023/) |
| Dentro l’opera e Gabinetto delle illusioni | `satie-gymnopedie-1.mp3` | *Gymnopédie n. 1*, Erik Satie, registrazione di Teknopazzo, CC0. Presente, convertita in MP3. [Registrazione originale](https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg) |
| Labirinto di Orfeo ed Euridice | `gluck-danza-spiriti-beati.mp3` | *Danza degli spiriti beati*, Christoph Willibald Gluck. [Versioni e licenze su IMSLP](https://imslp.org/wiki/Orfeo_ed_Euridice_(Gluck,_Christoph_Willibald)#Dance_of_the_Blessed_Spirits) |
| La discesa nell’Inferno | `liszt-dante.mp3` | *Après une lecture du Dante*, Franz Liszt, registrazione di Roberto Poli, CC BY-SA 3.0. [IMSLP, registrazione n. 7](https://imslp.org/wiki/Ann%C3%A9es_de_p%C3%A8lerinage_II,_S.161_(Liszt,_Franz)#Recordings) |

## Verifica

Build, lint e 51 test Node superati dopo il merge. I test coprono le soglie del catalogo attivo e l’invio con Supabase e Resend simulati. In Chromium a 360 px, con un profilo simulato, la Tela ha mostrato la soluzione e i premi di Napoli e del Filo di Arianna nello stesso risultato. Dal link diretto alla prova, «Continua» ha aperto il riepilogo a 14/18. Sono stati verificati anche il passaggio all’archivio in sola consultazione e la richiesta email dopo il salvataggio simulato. Il collaudo con Supabase e la consegna effettiva restano da fare.
