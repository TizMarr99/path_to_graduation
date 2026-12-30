# Configurazione e servizi

## Comandi

Usare Node.js e npm compatibili con il lockfile. Non esiste un vincolo `engines` in `package.json`.

```powershell
npm ci
# Solo se .env.local non esiste:
Copy-Item .env.example .env.local
# Compilare le variabili con i propri valori.
npm run dev
```

| Comando | Effetto |
| --- | --- |
| `npm run dev` | Vite con adapter locale per le API in `api/` |
| `npm run build` | Build frontend in `dist/` |
| `npm run lint` | ESLint |
| `npm run preview` | Anteprima statica; non esegue gli handler email |
| `node --test --test-concurrency=1 "tests/*.test.mjs" "scripts/*.test.mjs"` | Test di regressione Node e rendering React |

`vite.config.js` carica anche variabili server da `.env.local` e `.env` mediante parser custom. Non assumere tutte le funzionalità dotenv. `vercel.json` mantiene `/api/*` e riscrive gli altri percorsi verso la SPA. Il deploy deve ospitare frontend e funzioni Node.

Il workflow GitHub Actions **Verifiche progetto** esegue `npm ci`, lint, build e la suite Node su ogni pull request verso `main`, con Node 24 su Linux. Per verificare l'accesso e la persistenza nel browser serve un backend Supabase di test con un profilo fittizio.

## Variabili lette dal codice

| Variabile | Ambito e uso |
| --- | --- |
| `VITE_SUPABASE_URL` | Client/server: URL Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Client: chiave pubblica preferita |
| `VITE_SUPABASE_ANON_KEY` | Client: alternativa alla publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo server: accesso privilegiato per handler email |
| `RESEND_API_KEY` | Solo server: invio email |
| `RESEND_FROM_EMAIL` | Mittente obbligatorio su dominio verificato con Resend |
| `RESEND_FROM_NAME` | Nome mittente facoltativo |
| `TEST_EMAIL` | Opzionale: sostituisce il destinatario per prove |
| `VITE_API_BASE_URL` | Opzionale: base API; vuota per same origin |
| `VITE_BASE_URL` | Base pubblica per immagini nei template email |
| `VITE_ENABLE_DEV_TOOLS` | Flag consultato da `runtimeFlags.js`; verificare anche ruolo e pagina |

Le variabili `VITE_` sono pubbliche. Non usarle per chiavi privilegiate. Non condividere `.env.local` nelle chat.

## Preview Vercel e database di collaudo

Le pull request possono generare una Preview Vercel protetta dall'accesso all'account Vercel. Le variabili `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` di **Preview** puntano al progetto **La Mostra delle Ombre - Test**. `VITE_API_BASE_URL=/` mantiene le richieste sul dominio della Preview. Le chiavi privilegiate Supabase e Resend sono fuori da Preview, quindi i premi si possono provare con un profilo fittizio senza consegnare email.

Il database di collaudo è stato inizializzato con la struttura delle tabelle, funzioni e policy del gioco e con codici fittizi. Per usare lo stesso backend da Codex Cloud, configura URL e chiave pubblica del progetto di test nell'ambiente Cloud e consenti il suo hostname nelle impostazioni di rete. Le nuove impostazioni valgono dopo la ripubblicazione dell'ambiente.

Per il collaudo della Preview verifica che il deploy corrisponda al commit della pull request. Usa un codice di test, entra in una stanza, poi ricarica la pagina e controlla che la sessione riprenda dal punto salvato.

## Contratto Supabase

Fonte: `src/lib/supabaseGameApi.js`. Questa tabella descrive le chiamate attese, non lo schema SQL completo.

**Aggiornamento 17 novembre 2026:** la migration del pannello admin aggiunge registro economico, checkpoint e controllo revisioni. Contratti e verifiche sono in [Gestione admin](GESTIONE_ADMIN.md). `app_save_snapshot` salva anche movimenti e archivi nella stessa transazione. I vecchi reset elencati sotto sono disabilitati a favore di `admin_apply_operation`; il salvataggio separato archivi resta soltanto per compatibilità controllata.

| RPC | Parametri |
| --- | --- |
| `app_login` | `p_code` |
| `app_get_snapshot` | `p_code` |
| `app_save_snapshot` | `p_code`, `p_progress`, `p_daily` |
| `app_save_room_archive` | `p_code`, `p_category_id`, `p_archive` |
| `app_get_room_archive` | `p_code`, `p_category_id` |
| `app_clear_room_archives` | `p_code` |
| `admin_reset_daily_limits` | `p_admin_code`, `p_target_code` |
| `admin_reset_player` | `p_admin_code`, `p_target_code` |

Il wrapper espone inoltre `appDeletePlayerState`: delete dirette da `player_progress` e `player_daily_limits` per `access_code_id`, soggette alle policy effettive.

Tabelle referenziate: `access_codes`, `player_progress`, `player_daily_limits`, `player_room_archives`. Le email usano `access_codes.email` e `player_progress.email_state`. Nei documenti storici è riportata l'aggiunta manuale delle colonne JSONB `reward_state` ed `email_state`.

La migration `supabase/migrations/20260514000000_player_room_archives.sql` crea archivi e tre RPC, abilita RLS e blocca l'accesso diretto con una policy. La migration `20261117194025_admin_operations_and_credit_ledger.sql` aggiunge il pannello admin e sostituisce i percorsi di salvataggio/reset secondo il contratto corrente. Le funzioni identificano il giocatore tramite il codice e verificano separatamente il ruolo dell'attore per gli interventi amministrativi.

**Mancano lo schema iniziale e le definizioni delle RPC principali.** La migration dipende da `access_codes` e `app_get_snapshot`: non basta per inizializzare un database vuoto. Per un setup riproducibile recuperare schema, funzioni, grant e policy dal backend esistente e provarli in un ambiente di test. Le sole variabili ambiente non creano database o codici.

## Email

Client: `src/lib/emailApi.js`. Trigger: `src/components/PrizeEmailNotice.jsx`, dopo il salvataggio del premio. Corpo POST: `{ "accessCode": "CODICE_DI_TEST" }`.

| Endpoint | Contenuto |
| --- | --- |
| `/api/mail/music-prize-1` | Artefatto/gettone musica |
| `/api/mail/music-prize-2` | Premio concerto |
| `/api/mail/serie-film-artifact` | Artefatto serie-film |
| `/api/mail/serie-film-prize` | Premi aggiuntivi serie-film |
| `/api/mail/arte-mito-premi` | Filo di Arianna dopo il primo salvataggio che attesta la vittoria, con link alla raccolta `/mete` |

Gli handler verificano snapshot e condizioni premio, controllano il tracking, scelgono `TEST_EMAIL` oppure `access_codes.email`, inviano con Resend e aggiornano `email_state`. I template HTML sono negli handler. Un invio già registrato può produrre 409. Non ci sono handler dedicati a cura-corpo.

Gli invii usano il mittente configurato in `RESEND_FROM_EMAIL` e una chiave di idempotenza Resend per giocatore e premio. La migration `20261130005149_editable_content_and_email_tracking.sql` registra ogni mail con la RPC server `record_prize_email`, senza cambiare la revisione dei salvataggi. Prima di pubblicare la mail di Arte, applicare `20261228000000_art_room_prize_email.sql`, che abilita la chiave `arte_mito_premi`. `TEST_EMAIL` deve essere vuota nell’ambiente in cui la mail deve arrivare al destinatario del profilo, e `VITE_BASE_URL` deve puntare alla Mostra per caricare l’immagine. Gli invii mancanti possono ripartire al prossimo accesso o con **Riprova invio**. La registrazione conferma l’accettazione da parte di Resend. Per sapere se la mail è arrivata oppure è stata respinta, controllare l’evento nel pannello Resend.

La migration del Filo è applicata ai progetti Supabase Test e produzione. In produzione Vercel restituisce `TEST_EMAIL` vuota. La Preview è collegata a Supabase Test. Per inviare da Preview servono `SUPABASE_SERVICE_ROLE_KEY` del progetto Test e `RESEND_API_KEY`, entrambe tra le variabili server. La consegna controllata è stata collaudata tramite l’handler locale. [Verifica dei premi di Arte](PREMI_ARTE_MITO.md#verifica)

## Diagnosi

- Login: configurazione pubblica, presenza RPC, codice di test valido.
- Salvataggio: `syncError`, payload e contratto SQL effettivamente distribuito.
- Archivi: presenza migration e delle tre RPC.
- Email: configurazione server, service role, destinatario, condizioni premio, mittente e tracking.
- Immagini email: base URL pubblica e asset raggiungibili anche fuori dall'app.

Durante questa analisi non sono stati eseguiti invii email, reset o modifiche remote.


## Upload dei media da Dev

La migration dei contenuti crea il bucket pubblico `challenge-media` con un limite di 20 MB a file. `POST /api/admin/challenge-media` usa le stesse variabili server Supabase già previste per le email e autorizza solo codici admin. Il browser trasferisce il file direttamente a Storage tramite URL firmato. La prova usa il nuovo URL dopo **Salva contenuti**.
