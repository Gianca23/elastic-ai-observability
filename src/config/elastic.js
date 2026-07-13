/**
 * Elasticsearch client ufficiale.
 * Questo modulo ci permette di comunicare con il cluster Elastic.
 */
const { Client } = require("@elastic/elasticsearch");

/**
 * Importiamo la URL dal file .env
 */
const ELASTIC_URL = process.env.ELASTIC_URL;

/**
 * Creiamo il client Elasticsearch.
 */
const client = new Client({
    node: ELASTIC_URL
});

/**
 * Esportiamo il client per riutilizzarlo in tutta l'app.
 */
module.exports = client;