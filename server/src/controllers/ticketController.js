const mongoose = require("mongoose");
const Ticket = require("../models/Ticket");
const Counter = require("../models/Counter");
const User = require("../models/User");

const nextTicketNumber = async (companyId) => {
  const counter = await Counter.findOneAndUpdate(
    { companyId },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  return counter.seq;
};

// Which tickets can this user see? Clients see only their own.
const visibleTo = (req) => {
  const filter = { companyId: req.companyId };
  if (req.user.role === "client") filter.createdBy = req.user._id;
  return filter;
};

const populateUsers = (query) =>
  query.populate("createdBy", "name email role").populate("assignedTo", "name email role");

const handleError = (res, err) => {
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  res.status(500).json({ message: err.message });
};

// POST /api/tickets   (any logged-in user)
exports.createTicket = async (req, res) => {
  try {
    const { title, description, priority } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: "title and description are required" });
    }

    const ticket = await Ticket.create({
      companyId: req.companyId,
      ticketNumber: await nextTicketNumber(req.companyId),
      title,
      description,
      priority,
      createdBy: req.user._id,
    });

    res.status(201).json(ticket);
  } catch (err) {
    handleError(res, err);
  }
};

// GET /api/tickets?status=new&priority=high
exports.listTickets = async (req, res) => {
  try {
    const filter = visibleTo(req);
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;

    const tickets = await populateUsers(Ticket.find(filter).sort({ createdAt: -1 }));
    res.json(tickets);
  } catch (err) {
    handleError(res, err);
  }
};

// GET /api/tickets/:id
exports.getTicket = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid ticket id" });
    }
    const ticket = await populateUsers(
      Ticket.findOne({ _id: req.params.id, ...visibleTo(req) })
    );
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json(ticket);
  } catch (err) {
    handleError(res, err);
  }
};

// PATCH /api/tickets/:id   (admin, lead, engineer)
exports.updateTicket = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid ticket id" });
    }
    const ticket = await Ticket.findOne({ _id: req.params.id, companyId: req.companyId });
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    const { title, description, priority, status, assignedTo } = req.body;
    const role = req.user.role;
    const isManager = role === "admin" || role === "lead";

    // Only admin/lead can edit details, priority and assignment
    if ((title !== undefined || description !== undefined || priority !== undefined || assignedTo !== undefined) && !isManager) {
      return res.status(403).json({ message: "Only admin or lead can change this" });
    }

    if (assignedTo !== undefined) {
      if (assignedTo === null) {
        ticket.assignedTo = null;
      } else {
        if (!mongoose.isValidObjectId(assignedTo)) {
          return res.status(400).json({ message: "Invalid assignedTo id" });
        }
        const assignee = await User.findOne({
          _id: assignedTo,
          companyId: req.companyId,
          role: { $in: ["engineer", "lead"] },
        });
        if (!assignee) {
          return res.status(400).json({ message: "Assignee must be an engineer or lead in your company" });
        }
        ticket.assignedTo = assignee._id;
      }
    }

    if (title !== undefined) ticket.title = title;
    if (description !== undefined) ticket.description = description;
    if (priority !== undefined) ticket.priority = priority;
    if (status !== undefined) ticket.status = status;

    await ticket.save();
    const updated = await populateUsers(Ticket.findById(ticket._id));
    res.json(updated);
  } catch (err) {
    handleError(res, err);
  }
};

// DELETE /api/tickets/:id   (admin only)
exports.deleteTicket = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid ticket id" });
    }
    const ticket = await Ticket.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json({ message: "Ticket deleted" });
  } catch (err) {
    handleError(res, err);
  }
};