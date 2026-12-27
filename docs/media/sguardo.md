# Lo sguardo

45 risorse per 12 round. I collegamenti nel manifest puntano ai file originali con revisione Git fissa. Per i file da Musée imaginaire usare il secondo URL della provenienza per riprodurre lo SHA-256. Gli originali di lavoro sono in `/tmp/sg/` nella sessione di produzione. Non dipendere dalla loro permanenza. Le pagine dei musei, Wikimedia e Sketchfab hanno restituito CONNECT 403 al download diretto. Le copie scaricate dai repository pubblici sono state confrontate visivamente con le opere richieste. Oltre alle attribuzioni note, verificare i termini delle riproduzioni prima della diffusione.

## Dupe o originale

[Ingrandimenti](sguardo/dupe.jpg) · [340 px](sguardo/dupe-340.webp) · [780 px](sguardo/dupe-780.webp)

Quattro riproduzioni e quattro varianti. D1 è il Bacio di Brera con abito azzurro e pantaloni rossi. Campione rosa antico elaborato con ImageGen, colore trasferito selettivamente sull'originale per conservare le pieghe. D2, D3 e D5 usano ritocchi ImageGen sui dettagli, ricomposti con maschere sfumate. Verificata per sovrapposizione numerica l'estensione delle differenze prima della compressione, riportata in area_modificata_xyxy. La codifica WebP a qualità 92 può introdurre piccole differenze anche altrove. Su telefono rendere ingrandibili entrambe le immagini alla stessa scala, soprattutto per le labbra e per il bastone. Nel feedback usare il file con originale vero.

## Il laboratorio di restauro

[Interi](sguardo/restauro.jpg) · [Ricomposizione a 340 px](sguardo/restauro-340.webp) · [780 px](sguardo/restauro-780.webp) · [Interi di lavoro](../../media-sorgenti/arte-mito/lo-sguardo/restauro/)

18 tessere da tre originali. Per ogni intero di lavoro, 1 indica il riferimento e 2 la variante. Tagli verticali ai quinti, da sinistra a destra. Coordinate xyxy misurate rispetto all'intero. R1 Matisse 1910, figure rosse, avambraccio a destra del taglio 0,8. R2 Van Gogh, Amsterdam 1888, testiera a sinistra del taglio 0,8. R3 Canova, fotografia di Wilfredor CC0 secondo EXIF, scontorno vettoriale su fondo uniforme con 80 px aggiunti a sinistra. Ala spostata prima del taglio 0,4 e cerchio delle braccia nel pezzo centrale.

Controllati i quattro duplicati identici per opera prima di esportare. Ricomposte le sei versioni dalle tessere WebP e confrontate con gli interi. Scarto medio in luminanza arrotondato fra 0 e 2 su 255. In gioco presentare le sei strisce mescolate e verificare la presa sui pezzi stretti.

## Cosa manca nel quadro?

[Ingrandimenti](sguardo/manca.jpg) · [340 px](sguardo/manca-340.webp) · [780 px](sguardo/manca-780.webp)

Tre riproduzioni e tre versioni di domanda. M1 ha un riempimento ImageGen sul terreno. Ingombro stimato della lanterna sul fotogramma finale da (0,569, 0,651) a (0,665, 0,820), incluso il lato parzialmente coperto. Margine candidato 0,012 su ogni asse. Da collaudare con la sorgente mobile e la luce dinamica. M2 e M3 usano ellissi coprenti, indipendenti dai contorni. Offrire lo zoom anche alla conferma per distinguere i fiori.

## Le ombre rubate

[Viste](sguardo/ombre.jpg) · [Telo e fascio](sguardo/scena.jpg) · [Prova Discobolo](sguardo/prova-1.webp) · [Prova Pensatore](sguardo/prova-2.webp)

La [rifinitura artistica](rifinitura-arte-mito.md#le-ombre-rubate) propone cinque nuovi fotogrammi del Discobolo da scansione ad alta risoluzione. Le viste e i tempi descritti qui sotto si riferiscono alla prima consegna.

Dieci rendering da due modelli e tre elementi di scena condivisi. Scaricare l'OBJ di O1 o la coppia glTF e BIN di O2 indicata nel manifest. O1 deriva dal calco SMK KAS1074, versione decimata. Verificare le condizioni di riuso del derivato. O2 deriva da [Rigsters](https://sketchfab.com/3d-models/the-thinker-by-auguste-rodin-08a1e693c9674a3292dec2298b09e0ae), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), proiezioni ortografiche, ombre e rendering illuminato.

Rotazione attorno all'asse verticale della mesh centrata, Y in alto per O1 e Z in alto per O2. Zero celebre a 10° e 20° rispettivamente dopo conversione a Y verticale. Proiezioni successive a +125°, +95°, +65°, +35°. Altezza 90% della tavola quadrata. Zoccolo rettangolare fisso per O1, piano d'appoggio della roccia per O2. Nessuna vista a 180°. La quinta immagine illuminata è riservata alla soluzione. Il disco appare di scorcio anche nella prima vista e la mano del Pensatore emerge soprattutto nell'ultima. Da verificare quanto presto si riconoscano le due figure e se il 2/2 sia adeguato.

Verificate entrambe le sequenze WebP per decodifica e tempi dei fotogrammi. Quattro intervalli da 1.250 ms con tre dissolvenze da 150 ms incluse, buio a 5.000 ms. Integrazione futura per posizionamento dinamico del fascio s-02 su telo s-01, apertura del telo e sincronizzazione dello scatto s-03 a ciascuna accensione. Lo scatto è un effetto sintetico PCM mono di 160 ms, ancora da ascoltare sul dispositivo. I file di prova sono muti e non simulano gli acquisti. Tutte le verifiche di dimensione riguardano tavole offline, senza interfaccia o prova con giocatori.
