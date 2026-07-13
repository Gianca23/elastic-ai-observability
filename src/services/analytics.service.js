const elastic = require("../config/elastic");

/**
 * Campi realmente utili all'analisi AI.
 * Proiettarne solo un sottoinsieme riduce drasticamente la dimensione
 * del prompt (e quindi il tempo di risposta del modello).
 */
const SOURCE_FIELDS = [
    "timestamp",
    "level",
    "method",
    "endpoint",
    "status",
    "duration",
    "message"
];

/**
 * Recupera i log piu' recenti dal sistema, dando priorita' agli errori.
 * @param {number} size numero massimo di log da restituire
 */
async function getRecentLogs(size = 15) {

    const result = await elastic.search({
        index: process.env.ELASTIC_INDEX,
        size,
        _source: SOURCE_FIELDS,
        sort: [
            // Prima gli errori, poi i piu' recenti.
            // NB: si ordina sul sotto-campo .keyword perche' i campi
            // di tipo "text" non sono ordinabili in Elasticsearch.
            { "level.keyword": { order: "desc" } },
            { timestamp: { order: "desc" } }
        ],
        query: {
            match_all: {}
        }
    });

    return result.hits.hits.map(h => h._source);
}

module.exports = {
    getRecentLogs
};
