// ============================================================
//  Middleware — Autenticación JWT
// ============================================================

const jwt = require("jsonwebtoken");

/**
 * Verifica el token Bearer en el header Authorization.
 * Adjunta `req.user` con { id, role } para los siguientes handlers.
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token de autenticación requerido." });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, iat, exp }
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido o expirado." });
  }
}

module.exports = authenticate;
