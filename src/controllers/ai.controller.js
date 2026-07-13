/**
 * Controller AI:
 * prende i log da Elastic e li analizza con Ollama.
 */

const analyticsService = require("../services/analytics.service");
const { askAI, askAboutLogs } = require("../services/ai.service");

/**
 * Endpoint: /api/ai/analyze
 * Analizza gli ultimi log presenti su Elasticsearch e restituisce insight AI.
 */
async function analyzeLogs(req, res) {
  try {
    // Recupera i log reali raccolti dal middleware su Elasticsearch.
    const logs = await analyticsService.getRecentLogs();

    if (!logs || logs.length === 0) {
      return res.status(200).json({
        success: true,
        data: "Nessun log disponibile da analizzare."
      });
    }

    // Serializza i log in forma compatta per contenere la dimensione del prompt.
    const logsText = logs.map(l => JSON.stringify(l)).join("\n");

    console.log(`[AI CONTROLLER] Analyzing ${logs.length} logs (${logsText.length} chars)`);

    // Chiamata AI (lancia in caso di errore -> gestito qui sotto).
    const result = await askAI(logsText);

    return res.status(200).json({
      success: true,
      data: result
    });

  } catch (err) {
    // Gli errori di connessione (Elasticsearch/Ollama spenti) possono avere
    // message vuoto: ricostruiamo un dettaglio sempre leggibile per il debug.
    const details =
      err.response?.data?.error ||
      err.message ||
      err.meta?.body?.error?.reason ||
      `${err.name || "Error"}${err.code ? " (" + err.code + ")" : ""}`;

    // Se non riusciamo a raggiungere un servizio esterno, e' un 503, non un 500.
    const isConnError = ["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "ConnectionError"]
      .includes(err.code || err.name);
    const statusCode = isConnError ? 503 : 500;

    console.error("CONTROLLER ERROR:", details);

    return res.status(statusCode).json({
      success: false,
      error: isConnError
        ? "Servizio non raggiungibile (Elasticsearch o Ollama)"
        : "Errore analisi AI",
      details
    });
  }
}

/**
 * Endpoint: /api/ai/ask
 * Riceve una domanda in linguaggio naturale nel body
 * (es. { "question": "quali errori sono più comuni?" })
 * e la risponde basandosi sui log presenti su Elasticsearch.
 */
async function askQuestion(req, res) {
  try {
    const question = req.body?.question;

    // Validazione input.
    if (!question || typeof question !== "string" || question.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "Campo 'question' mancante o non valido nel body."
      });
    }

    // Recupera i log reali da Elasticsearch.
    const logs = await analyticsService.getRecentLogs();

    if (!logs || logs.length === 0) {
      return res.status(200).json({
        success: true,
        question,
        data: "Nessun log disponibile per rispondere alla domanda."
      });
    }

    const logsText = logs.map(l => JSON.stringify(l)).join("\n");

    console.log(`[AI CONTROLLER] Question: "${question}" over ${logs.length} logs`);

    const answer = await askAboutLogs(logsText, question.trim());

    return res.status(200).json({
      success: true,
      question,
      data: answer
    });

  } catch (err) {
    const details =
      err.response?.data?.error ||
      err.message ||
      err.meta?.body?.error?.reason ||
      `${err.name || "Error"}${err.code ? " (" + err.code + ")" : ""}`;

    const isConnError = ["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "ConnectionError"]
      .includes(err.code || err.name);
    const statusCode = isConnError ? 503 : 500;

    console.error("CONTROLLER ERROR:", details);

    return res.status(statusCode).json({
      success: false,
      error: isConnError
        ? "Servizio non raggiungibile (Elasticsearch o Ollama)"
        : "Errore risposta AI",
      details
    });
  }
}

module.exports = { analyzeLogs, askQuestion };
