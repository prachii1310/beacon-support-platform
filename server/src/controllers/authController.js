const jwt = require("jsonwebtoken");
const Company = require("../models/Company");
const User = require("../models/User");

const signToken = (user) =>
  jwt.sign(
    { id: user._id, companyId: user.companyId, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

const slugify = (text) =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// POST /api/auth/register-company
exports.registerCompany = async (req, res) => {
  try {
    const { companyName, name, email, password } = req.body;

    if (!companyName || !name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const slug = slugify(companyName);
    if (await Company.findOne({ slug })) {
      return res.status(409).json({ message: "Company name already taken" });
    }

    const company = await Company.create({ name: companyName, slug });
    const user = await User.create({
      companyId: company._id,
      name,
      email,
      password,
      role: "admin",
    });

    res.status(201).json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      company: { id: company._id, name: company.name, slug: company.slug },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { companySlug, email, password } = req.body;

    if (!companySlug || !email || !password) {
      return res.status(400).json({ message: "Company, email and password are required" });
    }

    const company = await Company.findOne({ slug: companySlug.toLowerCase() });
    if (!company) return res.status(401).json({ message: "Invalid credentials" });

    const user = await User.findOne({ companyId: company._id, email: email.toLowerCase() }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      company: { id: company._id, name: company.name, slug: company.slug },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  res.json({ user: req.user });
};