// ============================================================
//  Routes — Panel de Administración
// ============================================================

const { Router } = require("express");
const authenticate = require("../middlewares/auth");
const isAdmin = require("../middlewares/isAdmin");
const upload = require("../config/multer");
const { createProduct, updateProduct, deleteProduct } = require("../controllers/admin.controller");
const { getAllReservations } = require("../controllers/reservation.controller");

const router = Router();

// Todas las rutas de admin requieren autenticación + rol ADMIN
router.use(authenticate, isAdmin);

// ── Productos ────────────────────────────────────────────
// POST   /api/admin/products        → crear producto (con imagen)
router.post("/products", upload.single("image"), createProduct);

// PUT    /api/admin/products/:id    → actualizar producto
router.put("/products/:id", upload.single("image"), updateProduct);

// DELETE /api/admin/products/:id    → eliminar producto
router.delete("/products/:id", deleteProduct);

// ── Reservas (vista admin) ───────────────────────────────
// GET    /api/admin/reservations    → ver todas las reservas
router.get("/reservations", getAllReservations);

module.exports = router;
