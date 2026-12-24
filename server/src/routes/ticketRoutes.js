const express = require("express");
const {
  createTicket,
  listTickets,
  getTicket,
  updateTicket,
  deleteTicket,
} = require("../controllers/ticketController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const { tenant } = require("../middleware/tenant");

const router = express.Router();

router.use(protect, tenant);

router.post("/", createTicket);
router.get("/", listTickets);
router.get("/:id", getTicket);
router.patch("/:id", authorize("admin", "lead", "engineer"), updateTicket);
router.delete("/:id", authorize("admin"), deleteTicket);

module.exports = router;