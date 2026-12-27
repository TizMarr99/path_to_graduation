# La galleria e Un dio, due nomi

Le 16 riproduzioni della prima consegna provengono da raccolte accessibili su GitHub. Le quattro successive provengono dai file forniti dall’utente. I file di gioco sono nelle cartelle [La galleria](../../public/arte-mito/la-galleria/) e [Gli dèi](../../public/arte-mito/gli-dei/). Per riprendere i sorgenti temporanei della prima consegna usare il collegamento alla revisione esatta in `provenienza` e verificare `sha256Sorgente` nel manifest. Verificare i diritti prima della pubblicazione, in particolare per Dalí, Picasso, Magritte e il fotografo non identificato di C3.

| Gioco | Recuperati | Generati | Modifiche artistiche | Riusi previsti | Stato | Anteprime |
|---|---:|---:|---:|---:|---|---|
| Dentro l’opera | 8 | 0 | 0 | 1 | pronto | [360](galleria/dentro-opera-360.jpg) · [800](galleria/dentro-opera-800.jpg) |
| Il gabinetto delle illusioni | 3 | 0 | 0 | 0 | recuperato, da verificare | [Prova IL1](galleria/holbein.png) · [IL2](../../public/arte-mito/la-galleria/illusioni/il2.webp) · [IL3](../../public/arte-mito/la-galleria/illusioni/il3.webp) |
| Il cartellino sabotato | 5 | 0 | 0 | 2 | pronto | [360](galleria/cartellino-360.jpg) · [800](galleria/cartellino-800.jpg) |
| Un dio, due nomi | 4 | 0 | 0 | 0 | quattro foto disponibili | [Prima tavola a 360 px](galleria/due-nomi-360.jpg) · [N2](../../public/arte-mito/gli-dei/due-nomi/n2.webp) · [N4](../../public/arte-mito/gli-dei/due-nomi/n4.webp) |

Cinque WebP conservati e undici conversioni in WebP senza ritaglio. Controllati la decodifica, l’assenza di metadati EXIF/XMP e i dettagli visivi su tavole statiche con celle da 360 e 800 px di larghezza. Restano da verificare i comandi e le tolleranze nell’interfaccia reale, compresa la resa su schermi ad alta densità.

## Indicazioni per l’integrazione

- IN1 conserva la canestra intera. IN2 offre 3000 px sul lato lungo per lo zoom. IN3 conserva l’intero Cenacolo. La convergenza stimata sulla testa di Cristo è circa (960, 442) su 1920 × 960. Il manifest separa la stima dai raggi proposti per l’area di risposta. Tracciare le linee di soluzione solo alla conferma.
- IN4 è il ritratto di Dora Maar con la mano al viso, distinto dalla versione col gatto. Occhi e naso leggibili anche nella tavola piccola. IN5 parte da 01, poi mostra 01, 02 e 03 affiancati alla stessa altezza. La terza versione misura 559 × 874 px, quindi evitare il forte ingrandimento. IN6 conserva integralmente la frase dipinta.
- IL1 usa sigle tecniche locali per la serie priva di numeri nel piano. Per la prova su Holbein ho ruotato il piano di 23° in senso orario attorno a (550, 1050) su 1200 × 1183 e proiettato da destra con la camera distante 1,75 larghezze. Per coordinate locali ruotate in pixel, la proiezione è `u = x cos(θ) / (1 − x sin(θ)/2100)`, `v = y / (1 − x sin(θ)/2100)`. La tavola mostra il dettaglio a 2× con 81°, 83° e 84° da sinistra a destra. Le orbite e la mandibola risultano distinte, con proporzioni convincenti soprattutto a 83°. Questi tre campioni sono prove visive. Le soglie di accettazione restano aperte.
- C1–C5 sono privi di cartellino. Riutilizzare C2 nel feedback per mostrare il gruppo di Manet del 1863. Per C5 evidenziare Eraclito sul gradino solo dopo la conferma finale. Il rettangolo stimato nel manifest segue l’ordine x, y, larghezza, altezza.
- N1 mostra calice, uva e foglie. In N3 sono visibili faretra e cervide. La [foto di Shonagon](https://commons.wikimedia.org/wiki/File:Diane_de_Versailles_-_Mus%C3%A9e_du_Louvre_AGER_Ma_589.jpg) è indicata come CC0 nei [crediti della raccolta](https://raw.githubusercontent.com/oikoslabs/oikoslabs.github.io/12affa47def9848d992548e357b8170d115f4d3b/mythologia/en/k/artemis.html). Mantenere entro 420 × 560 px o procurarsi il master per lo zoom.

## Quattro recuperi dalla review

I JPEG scaricati sono stati rinominati e spostati in [media-sorgenti](../../media-sorgenti/arte-mito/). Le copie di gioco sono WebP Q91 dell’immagine intera. È stato applicato l’orientamento EXIF di N2 prima della conversione. Le quattro risorse sono registrate nel [manifest](../MEDIA_ARTE_MITO_MANIFEST.json) con hash del JPEG e del WebP.

| Sigla | Riscontri e verifica residua | Fonte e crediti |
|---|---|---|
| IL2 | Ciotola dritta in partenza, volto leggibile a 180°. Misurare gli occhi nel sistema di coordinate della vista iniziale. | [Museo di Cremona](https://musei.comune.cremona.it/it/musei/museo-civico-ala-ponzone/sala-cinquecento/ortolano) · [File e condizioni di riuso](https://commons.wikimedia.org/wiki/File:Arcimboldo_Vegetables_upsidedown.jpg) |
| IL3 | Il busto è riconoscibile nella tavola statica. Misurare le due teste e verificare i diritti del JPEG fornito prima della diffusione. | JPEG scaricato da Facebook, autore della riproduzione non identificato. [Scheda dell’opera, The Dalí](https://thedali.org/wp-content/uploads/2024/10/Website-Research-Text.pdf#page=9) |
| N2 | Pallade di Velletri del Louvre. L’elmo è visibile e l’egida si apprezza a ingrandimento. | Kimberly Vardeman (kimberlykv). [Foto](https://commons.wikimedia.org/wiki/File:Velletri_Pallas_(6284950966).jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| N4 | Figura intera del Bargello, caduceo e ali visibili. | Rufus46, ritaglio e livelli di Sailko. [Foto](https://commons.wikimedia.org/wiki/File:Mercurio_volante,_Giambologna,_Bargello_Florenz-01.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
