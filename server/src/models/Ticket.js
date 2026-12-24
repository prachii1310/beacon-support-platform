const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true, index: true },
    ticketNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true },
    priority: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium" },
    status: { type: String, enum: ["new", "in_progress", "resolved", "closed"], default: "new" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

// Ticket number is unique inside one company
ticketSchema.index({ companyId: 1, ticketNumber: 1 }, { unique: true });

module.exports = mongoose.model("Ticket", ticketSchema);