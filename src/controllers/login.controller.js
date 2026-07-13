/**
 * Controller login:
 * simula autenticazione utente
 */

async function login(req, res) {

    const { username, password } = req.body;

    if (username === "admin" && password === "admin") {

        return res.json({
            success: true,
            message: "Login effettuato"
        });
    }

    return res.status(401).json({
        success: false,
        message: "Credenziali non valide"
    });
}

module.exports = {
    login
};