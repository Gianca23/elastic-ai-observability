/**
 * Repository: livello di accesso ai dati (Elasticsearch)
 * Qui centralizziamo tutte le operazioni sull'indice.
 */

const elastic = require("../config/elastic");

const INDEX = process.env.ELASTIC_INDEX;

/**
 * Inserisce un log dentro Elasticsearch
 */
async function saveLog(log) {

    return await elastic.index({
        index: INDEX,
        document: log
    });
}

/**
 * Ricerca generica dei log
 */
async function searchLogs(query) {

    return await elastic.search({
        index: INDEX,
        query: query
    });
}

module.exports = {
    saveLog,
    searchLogs
};