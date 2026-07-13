# Elastic AI Observability

Piccola applicazione **Node.js + Express** che dimostra un flusso di *observability* potenziato dall'AI:

1. Ogni richiesta HTTP viene tracciata da un middleware e salvata come log strutturato su **Elasticsearch**.
2. Due endpoint AI recuperano i log da Elasticsearch e li fanno analizzare da un modello LLM locale servito da **[Ollama](https://ollama.com/)** — sia per un'analisi automatica dei problemi, sia per rispondere a domande in linguaggio naturale sui log.

Tutto gira in locale: nessun servizio cloud né API key.

## Architettura

```
Client HTTP
    │
    ▼
Express (app.js)
    │  helmet · express.json · logger.middleware
    ├──────────────► Elasticsearch   (scrittura log a ogni richiesta)
    │
    ├─ POST /api/login          login simulato (admin/admin)
    ├─ POST /api/ai/analyze     analisi automatica dei log via Ollama
    └─ POST /api/ai/ask         Q&A in linguaggio naturale sui log via Ollama
                                        │
                                        └─ legge i log da Elasticsearch
```

Il codice è organizzato a livelli:

| Cartella | Responsabilità |
|---|---|
| `src/routes` | Definizione degli endpoint |
| `src/controllers` | Gestione richiesta/risposta HTTP |
| `src/services` | Logica applicativa (AI, analytics, log) |
| `src/repositories` | Accesso ai dati su Elasticsearch |
| `src/middleware` | Logging automatico delle richieste |
| `src/config` | Client Elasticsearch |
| `src/utils` | Utility (generazione request id) |

## Prerequisiti

- [Node.js](https://nodejs.org/) 18+
- [Elasticsearch](https://www.elastic.co/downloads/elasticsearch) 8.x in ascolto su `http://localhost:9200`
- [Ollama](https://ollama.com/) in ascolto su `http://localhost:11434` con un modello scaricato:

  ```bash
  ollama pull llama3.2:1b
  ```

## Installazione

```bash
# 1. Clona il repository
git clone https://github.com/Gianca23/elastic-ai-observability.git
cd elastic-ai-observability

# 2. Installa le dipendenze
npm install

# 3. Crea il file .env a partire dall'esempio
cp .env.example .env    # su Windows: copy .env.example .env
```

### Variabili d'ambiente (`.env`)

| Variabile | Default | Descrizione |
|---|---|---|
| `PORT` | `3000` | Porta del server HTTP |
| `ELASTIC_URL` | `http://localhost:9200` | URL del cluster Elasticsearch |
| `ELASTIC_INDEX` | `application_logs` | Indice in cui salvare i log |
| `OLLAMA_URL` | `http://localhost:11434` | URL del server Ollama |
| `OLLAMA_MODEL` | `llama3.2:1b` | Modello LLM usato per l'analisi |

## Avvio

```bash
npm run dev     # con reload automatico (nodemon)
# oppure
npm start
```

Verifica che sia attivo:

```bash
curl http://localhost:3000/
# { "application": "Elastic AI Observability", "version": "1.0.0", "status": "running" }
```

## API

| Metodo | Endpoint | Descrizione |
|---|---|---|
| `GET`  | `/` | Health check |
| `POST` | `/api/login` | Login simulato (`admin` / `admin`) |
| `POST` | `/api/ai/analyze` | Analisi automatica degli ultimi log (nessun body) |
| `POST` | `/api/ai/ask` | Q&A sui log — body: `{ "question": "..." }` |

### Esempi

```bash
# Login (genera un log INFO)
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}'

# Login errato (genera un log ERROR)
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"hacker","password":"wrong"}'

# Analisi AI degli ultimi log
curl -X POST http://localhost:3000/api/ai/analyze

# Domanda in linguaggio naturale sui log
curl -X POST http://localhost:3000/api/ai/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"quali errori sono più comuni?"}'
```

> Il flusso consigliato per una demo è: health check → login OK → login KO → analisi AI.
> Nel repository trovi anche `postman_collection.json`, importabile in Postman con gli stessi step già pronti.

## Note

- Il login è **simulato** a scopo dimostrativo: le credenziali sono hardcoded (`admin`/`admin`), non usarlo in produzione.
- Il middleware di logging maschera i campi sensibili (`password`, `token`, `authorization`) prima di salvarli su Elasticsearch.
- Se Elasticsearch o Ollama non sono raggiungibili, gli endpoint AI rispondono con `503`.

## Licenza

ISC
