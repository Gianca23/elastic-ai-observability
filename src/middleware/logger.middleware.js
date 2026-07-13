/**
 * Middleware di logging:
 * intercetta ogni richiesta HTTP e la salva in Elasticsearch.
 */

const logService = require("../services/log.service");
const { generateRequestId } = require("../utils/request-id");

/**
 * Middleware Express
 */
async function loggerMiddleware(req, res, next) {

    /**
     * Generiamo un ID unico per la richiesta
     */
    const requestId = generateRequestId();

    /**
     * Timestamp di inizio richiesta
     */
    const start = Date.now();

    /**
     * Aggiungiamo requestId alla request
     */
    req.requestId = requestId;

    /**
     * Quando la response viene completata,
     * intercettiamo il risultato.
     */
    res.on("finish", async () => {

        const duration = Date.now() - start;

        /**
         * Copia del body con i campi sensibili mascherati,
         * per non salvare mai credenziali in chiaro su Elasticsearch.
         */
        const safeBody = { ...req.body };
        for (const field of ["password", "token", "authorization"]) {
            if (safeBody[field]) safeBody[field] = "***";
        }

        /**
         * Struttura del log che andrà su Elasticsearch
         */
        const log = {
            requestId,
            endpoint: req.originalUrl,
            route: req.route ? req.route.path : req.originalUrl,
            method: req.method,
            status: res.statusCode,
            duration,
            ip: req.ip,
            userAgent: req.headers["user-agent"],
            level: res.statusCode >= 400 ? "ERROR" : "INFO",
            message: `Request ${req.method} ${req.originalUrl}`,
            service: "elastic-ai-observability",
            environment: process.env.NODE_ENV || "development",
            params: req.params,
            query: req.query,
            body: safeBody,
            timestamp: new Date()
        };

        /**
         * Salvataggio asincrono del log.
         * Il try/catch è indispensabile: senza, un errore di scrittura
         * (es. Elasticsearch irraggiungibile) diventa un unhandled
         * promise rejection che può far crashare il processo.
         */
        try {
            await logService.createLog(log);
        } catch (err) {
            console.error("[LOGGER] Log write failed:", err.message);
        }
    });

    next();
}

module.exports = loggerMiddleware;