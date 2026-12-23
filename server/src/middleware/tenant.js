// Puts the logged-in user's companyId on req.
// RULE: every database query must filter by req.companyId.
exports.tenant = (req, res, next) => {
  if (!req.user || !req.user.companyId) {
    return res.status(403).json({ message: "No company found for this user" });
  }
  req.companyId = req.user.companyId;
  next();
};