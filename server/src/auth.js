function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: { en: "Please log in.", bn: "অনুগ্রহ করে লগইন করো।" } });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user?.is_admin) {
    return res.status(403).json({ error: { en: "Admins only.", bn: "শুধু অ্যাডমিনের জন্য।" } });
  }
  next();
}

module.exports = { requireLogin, requireAdmin };
