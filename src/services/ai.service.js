const axios = require("axios");

/**
 * Configurazione Ollama presa dal file .env
 * (con fallback ai valori di default per lo sviluppo locale).
 */
const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "gemma3:1b";

/**
 * Funzione di basso livello: invia un prompt a Ollama e restituisce la risposta.
 *
 * NB: in caso di errore LANCIA un'eccezione.
 * La gestione dell'errore (risposta HTTP) è responsabilità del controller,
 * così il tipo di ritorno resta coerente: sempre una stringa in caso di successo.
 * @param {string} prompt
 * @param {number} numPredict numero massimo di token generati
 */
async function callOllama(prompt, numPredict = 120) {
  const response = await axios.post(
    `${OLLAMA_URL}/api/generate`,
    {
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      options: {
        num_predict: numPredict
      }
    },
    {
      responseType: "json",
      timeout: 120000
    }
  );

  console.log("[AI SERVICE] Ollama response received");

  // RISPOSTA MODELLO (stringa)
  return response.data.response;
}

/**
 * Analisi automatica di osservabilità: l'AI riassume i problemi principali.
 * @param {string} logs log serializzati
 */
async function askAI(logs) {
  const prompt = `
Sei un sistema di osservabilità avanzato.

Analizza questi log e rispondi:

- Problemi principali
- Errori ricorrenti
- Endpoint critici
- Cause probabili

LOGS:
${logs}
`;

  return callOllama(prompt);
}

/**
 * Q&A sui log: l'utente pone una domanda in linguaggio naturale
 * (es. "quali errori sono più comuni?") e l'AI risponde usando SOLO i log forniti.
 * @param {string} logs log serializzati
 * @param {string} question domanda dell'utente
 */
async function askAboutLogs(logs, question) {
  const prompt = `
Sei un assistente di osservabilità. Rispondi alla domanda dell'utente
basandoti ESCLUSIVAMENTE sui log forniti qui sotto.
Se i log non contengono informazioni sufficienti, dillo esplicitamente.
Rispondi in italiano, in modo conciso.

DOMANDA:
${question}

LOGS:
${logs}
`;

  return callOllama(prompt);
}

module.exports = { askAI, askAboutLogs };
