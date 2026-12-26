# La galleria e Un dio, due nomi

Le 16 riproduzioni nelle cartelle [La galleria](../../public/arte-mito/la-galleria/) e [Gli dèi](../../public/arte-mito/gli-dei/) provengono da raccolte accessibili su GitHub. Gli SVG del prototipo non sono riproduzioni delle opere. I file sorgente scaricati in `/tmp/gal` sono temporanei. Per recuperarli usare il collegamento alla revisione esatta in `provenienza` e verificare `sha256Sorgente` nel manifest. Il riferimento ai diritti delle opere e delle fotografie va controllato prima di pubblicare, in particolare per Picasso, Magritte e il fotografo non identificato di C3.

| Gioco | Recuperati | Generati | Modifiche artistiche | Riusi previsti | Stato | Anteprime |
|---|---:|---:|---:|---:|---|---|
| Dentro l’opera | 8 | 0 | 0 | 1 | pronto | [360](galleria/dentro-opera-360.jpg) · [800](galleria/dentro-opera-800.jpg) |
| Il gabinetto delle illusioni | 1 | 0 | 0 | 0 | bloccato su IL2 e IL3 | [360](galleria/illusioni-360.jpg) · [800](galleria/illusioni-800.jpg) · [prova IL1](galleria/holbein.png) |
| Il cartellino sabotato | 5 | 0 | 0 | 2 | pronto | [360](galleria/cartellino-360.jpg) · [800](galleria/cartellino-800.jpg) |
| Un dio, due nomi | 2 | 0 | 0 | 0 | bloccato su N2 e N4 | [360](galleria/due-nomi-360.jpg) · [800](galleria/due-nomi-800.jpg) |

Cinque WebP conservati e undici conversioni in WebP senza ritaglio. Controllati la decodifica, l’assenza di metadati EXIF/XMP e i dettagli visivi su tavole statiche con celle da 360 e 800 px di larghezza. Restano da verificare i comandi e le tolleranze nell’interfaccia reale, compresa la resa su schermi ad alta densità.

## Indicazioni per l’integrazione

- IN1 conserva la canestra intera. IN2 offre 3000 px sul lato lungo per lo zoom. IN3 conserva l’intero Cenacolo. La convergenza stimata sulla testa di Cristo è circa (960, 442) su 1920 × 960. Il manifest separa la stima dai raggi proposti per l’area di risposta. Tracciare le linee di soluzione solo alla conferma.
- IN4 è il ritratto di Dora Maar con la mano al viso, distinto dalla versione col gatto. Occhi e naso leggibili anche nella tavola piccola. IN5 parte da 01, poi mostra 01, 02 e 03 affiancati alla stessa altezza. La terza versione misura 559 × 874 px, quindi evitare il forte ingrandimento. IN6 conserva integralmente la frase dipinta.
- IL1 usa sigle tecniche locali per la serie priva di numeri nel piano. Per la prova su Holbein ho ruotato il piano di 23° in senso orario attorno a (550, 1050) su 1200 × 1183 e proiettato da destra con la camera distante 1,75 larghezze. Per coordinate locali ruotate in pixel, la proiezione è `u = x cos(θ) / (1 − x sin(θ)/2100)`, `v = y / (1 − x sin(θ)/2100)`. La tavola mostra il dettaglio a 2× con 81°, 83° e 84° da sinistra a destra. Le orbite e la mandibola risultano distinte, con proporzioni convincenti soprattutto a 83°. Questi tre campioni sono prove visive. Le soglie di accettazione restano aperte.
- C1–C5 sono privi di cartellino. Riutilizzare C2 nel feedback per mostrare il gruppo di Manet del 1863. Per C5 evidenziare Eraclito sul gradino solo dopo la conferma finale. Il rettangolo stimato nel manifest segue l’ordine x, y, larghezza, altezza.
- N1 mostra calice, uva e foglie. In N3 sono visibili faretra e cervide. La [foto di Shonagon](https://commons.wikimedia.org/wiki/File:Diane_de_Versailles_-_Mus%C3%A9e_du_Louvre_AGER_Ma_589.jpg) è indicata come CC0 nei [crediti della raccolta](https://raw.githubusercontent.com/oikoslabs/oikoslabs.github.io/12affa47def9848d992548e357b8170d115f4d3b/mythologia/en/k/artemis.html). Mantenere entro 420 × 560 px o procurarsi il master per lo zoom.

## Ripresa dei quattro recuperi bloccati

Le pagine museali e i download esterni al circuito consentito hanno restituito HTTP 403 al proxy. La ricerca web ha fornito riferimenti ma nessun file binario utilizzabile. Servono le riproduzioni esatte o accesso alle fonti qui indicate.

| Sigla | Fonti da riprovare | Riscontri e verifica residua |
|---|---|---|
| IL2 | [Museo di Cremona](https://musei.comune.cremona.it/it/musei/museo-civico-ala-ponzone/sala-cinquecento/ortolano) · [Commons](https://upload.wikimedia.org/wikipedia/commons/4/49/Arcimboldo_Vegetables.jpg) | Altre raccolte contengono Vertumno o le stagioni. Verificare che la partenza mostri la ciotola, provare 180° e misurare gli occhi sulla ciotola iniziale. |
| IL3 | [The Dalí, p. 9](https://thedali.org/wp-content/uploads/2024/10/Website-Research-Text.pdf#page=9) · [riproduzione candidata](https://wahooart.com/media/artworks/images/full/78/d5/78d5e54de34b461ca68aab3f3511742e.Jpg) | Esaminate anche 139 immagini di Dalí nella raccolta artist_from_art senza trovare la composizione richiesta. Verificare il busto a distanza e misurare le due teste a scala iniziale. |
| N2 | [Louvre](https://collections.louvre.fr/ark%3A/53355/cl010278203) · [foto candidata](https://collections.louvre.fr/media/cache/large/0000000021/0000278203/0000637203_OG.JPG) | Le altre foto di Atena trovate non permettono di confermare la statua di Velletri. Verificare elmo e gorgone sull’egida, escludere l’ulivo anche nella soluzione. |
| N4 | [Commons](https://commons.wikimedia.org/wiki/File:Giambologna,_mercurio.JPG) | Scartata la sagoma specchiata e ricolorata di hermes-circuit-bench. Verificare la versione del Bargello, il caduceo e le ali su una foto intera. |
