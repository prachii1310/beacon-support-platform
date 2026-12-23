const express = require("express");
const { registerCompany, login, me } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/register-company", registerCompany);
router.post("/login", login);
router.get("/me", protect, me);

module.exports = router;