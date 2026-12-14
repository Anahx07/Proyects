// ============================================================
//  App Principal — Express Server
// ============================================================

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

// ── Importar Rutas ───────────────────────────────────────
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const adminRoutes = require("./routes/admin.routes");
const reservationRoutes = require("./routes/reservation.routes");

const app = express();
const PORT = process.env.PORT || 4000;

// ── Middlewares Globales ─────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir imágenes subidas como archivos estáticos
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// ── Rutas ────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reservations", reservationRoutes);

// ── Health Check ─────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// ── Manejo global de errores (Multer y otros) ────────────
app.use((err, _req, res, _next) => {
  // Error de Multer (archivo muy grande, formato no permitido, etc.)
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "La imagen excede el tamaño máximo de 5 MB." });
  }
  if (err.message?.includes("Formato de imagen")) {
    return res.status(400).json({ error: err.message });
  }

  console.error("Error no manejado:", err);
  return res.status(500).json({ error: "Error interno del servidor." });
});

// ── Iniciar Servidor ─────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀  Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📦  Endpoints disponibles:`);
  console.log(`    POST   /api/auth/register`);
  console.log(`    POST   /api/auth/login`);
  console.log(`    GET    /api/products`);
  console.log(`    GET    /api/products/:id`);
  console.log(`    POST   /api/admin/products`);
  console.log(`    PUT    /api/admin/products/:id`);
  console.log(`    DELETE /api/admin/products/:id`);
  console.log(`    GET    /api/admin/reservations`);
  console.log(`    POST   /api/reservations`);
  console.log(`    GET    /api/reservations`);
  console.log(`    PATCH  /api/reservations/:id/cancel`);
  console.log(`    GET    /api/health\n`);
});
