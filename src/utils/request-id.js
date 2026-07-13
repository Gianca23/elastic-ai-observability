/**
 * Generatore di ID univoci per tracciare ogni richiesta.
 */
const { v4: uuidv4 } = require("uuid");

function generateRequestId() {
    return uuidv4();
}

module.exports = {
    generateRequestId
};