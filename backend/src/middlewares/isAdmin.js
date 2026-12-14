// ============================================================
//  Middleware — Verificación de rol ADMIN
//  Debe ejecutarse DESPUÉS de authenticate.
// ============================================================

function isAdmin(req, res, next) {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({ error: "Acceso denegado. Se requiere rol ADMIN." });
  }
  next();
}

module.exports = isAdmin;
