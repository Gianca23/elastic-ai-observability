/**
 * Importa Express.
 * Express è il framework che utilizzeremo
 * per esporre le nostre API REST.
 */
const express = require("express");

const helmet = require("helmet");

const loggerMiddleware = require("./middleware/logger.middleware");

const loginRoutes = require("./routes/login.routes");

const aiRoutes = require("./routes/ai.routes");

/**
 * Crea l'applicazione Express.
 */
const app = express();

/**
 * Header di sicurezza HTTP (protezione base contro attacchi comuni).
 */
app.use(helmet());

/**
 * Permette ad Express di leggere automaticamente
 * il body JSON inviato dalle richieste HTTP.
 */
app.use(express.json());

/**
 * Middleware globale di logging
 */
app.use(loggerMiddleware);

/**
 * Endpoint AI
 */
app.use("/api/ai", aiRoutes);

app.use("/api", loginRoutes);

/**
 * Endpoint di test.
 *
 * Serve solamente per verificare che
 * l'applicazione sia stata configurata
 * correttamente.
 */
app.get("/", (req, res) => {

    res.json({

        application: "Elastic AI Observability",

        version: "1.0.0",

        status: "running"

    });

});

/**
 * Esporta l'applicazione.
 */
module.exports = app;