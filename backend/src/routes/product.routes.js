// ============================================================
//  Routes — Catálogo Público
// ============================================================

const { Router } = require("express");
const { getProducts, getProductById } = require("../controllers/product.controller");

const router = Router();

// GET /api/products          → catálogo completo (con filtros opcionales)
router.get("/", getProducts);

// GET /api/products/:id      → detalle de un producto
router.get("/:id", getProductById);

module.exports = router;
