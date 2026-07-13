const express = require("express");
const router = express.Router();

const loginController = require("../controllers/login.controller");

/**
 * Route login
 */
router.post("/login", loginController.login);

module.exports = router;