/**
 * Carica automaticamente tutte le variabili presenti
 * nel file .env all'interno di process.env.
 */
require("dotenv").config();

/**
 * Importa l'applicazione Express configurata.
 * Tutta la configurazione dell'app verrà fatta
 * nel file app.js.
 */
const app = require("./app");

/**
 * Recupera la porta dal file .env.
 * Se non presente utilizza la 3000.
 */
const PORT = process.env.PORT || 3000;

/**
 * Avvia il server HTTP.
 */
app.listen(PORT, () => {

    console.log("");

    console.log("================================");

    console.log(" Elastic AI Observability ");

    console.log("================================");

    console.log("");

    console.log(`Server avviato sulla porta ${PORT}`);

});