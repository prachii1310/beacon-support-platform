const User = require("../models/User");

const ROLES = ["admin", "lead", "engineer", "client"];

// POST /api/users  (admin only)
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "name, email, password and role are required" });
    }
    if (!ROLES.includes(role)) {
      return res.status(400).json({ message: `role must be one of: ${ROLES.join(", ")}` });
    }

    const user = await User.create({
      companyId: req.companyId, // always from the token, never from the request body
      name,
      email,
      password,
      role,
    });

    res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "This email already exists in your company" });
    }
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users  (admin, lead)
exports.listUsers = async (req, res) => {
  try {
    const users = await User.find({ companyId: req.companyId }).sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/:id  (admin, lead)
exports.getUser = async (req, res) => {
  try {
    // Filtering by companyId means another company's user is simply "not found"
    const user = await User.findOne({ _id: req.params.id, companyId: req.companyId });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: "Invalid user id" });
  }
};