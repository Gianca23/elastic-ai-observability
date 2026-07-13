/**
 * Service layer:
 * contiene la logica applicativa sui log.
 */

const logRepository = require("../repositories/log.repository");

/**
 * Salva un log dopo eventuali trasformazioni
 */
async function createLog(log) {

    return await logRepository.saveLog(log);
}

module.exports = {
    createLog
};