const express = require("express");
const { createUser, listUsers, getUser } = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const { tenant } = require("../middleware/tenant");

const router = express.Router();

// Every route below needs: logged in -> company attached
router.use(protect, tenant);

router.post("/", authorize("admin"), createUser);
router.get("/", authorize("admin", "lead"), listUsers);
router.get("/:id", authorize("admin", "lead"), getUser);

module.exports = router;