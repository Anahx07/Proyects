// ============================================================
//  Controller — Autenticación (Registro & Login)
// ============================================================

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");

const SALT_ROUNDS = 10;

/**
 * POST /api/auth/register
 * Registra un nuevo cliente.
 */
async function register(req, res) {
  try {
    const { name, email, password, phone, address } = req.body;

    // ── Validaciones básicas ───────────────────────────────
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Nombre, correo y contraseña son obligatorios." });
    }

    // ── Verificar que el correo no exista ──────────────────
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(409).json({ error: "El correo ya está registrado." });
    }

    // ── Hashear contraseña y crear usuario ─────────────────
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        address: address || null,
        role: "CLIENT",
      },
      select: { id: true, name: true, email: true, role: true, phone: true, address: true, createdAt: true },
    });

    return res.status(201).json({ message: "Usuario registrado exitosamente.", user });
  } catch (error) {
    console.error("Error en register:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

/**
 * POST /api/auth/login
 * Login unificado → retorna JWT + rol.
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Correo y contraseña son obligatorios." });
    }

    // ── Buscar usuario ─────────────────────────────────────
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Credenciales inválidas." });
    }

    // ── Comparar contraseña ────────────────────────────────
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Credenciales inválidas." });
    }

    // ── Generar JWT ────────────────────────────────────────
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    return res.json({
      message: "Inicio de sesión exitoso.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

module.exports = { register, login };
