// ============================================================
//  Controller — Catálogo Público de Productos
// ============================================================

const prisma = require("../lib/prisma");

/**
 * GET /api/products
 * Lista todos los productos (público, sin autenticación).
 * Soporta filtros opcionales por query string:
 *   ?category=SHOES | WATCHES
 *   ?search=texto
 *   ?minPrice=10&maxPrice=200
 */
async function getProducts(req, res) {
  try {
    const { category, search, minPrice, maxPrice } = req.query;

    const where = {};

    // Filtro por categoría
    if (category && ["SHOES", "WATCHES"].includes(category.toUpperCase())) {
      where.category = category.toUpperCase();
    }

    // Búsqueda por nombre o descripción
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    // Filtro por rango de precio
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return res.json({ count: products.length, products });
  } catch (error) {
    console.error("Error en getProducts:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

/**
 * GET /api/products/:id
 * Detalle de un producto específico (público).
 */
async function getProductById(req, res) {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    return res.json({ product });
  } catch (error) {
    console.error("Error en getProductById:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

module.exports = { getProducts, getProductById };
