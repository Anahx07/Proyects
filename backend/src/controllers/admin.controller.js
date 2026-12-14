// ============================================================
//  Controller — Panel de Administración (CRUD Productos)
// ============================================================

const prisma = require("../lib/prisma");
const fs = require("fs");
const path = require("path");

/**
 * POST /api/admin/products
 * Crea un producto nuevo (con imagen opcional vía Multer).
 */
async function createProduct(req, res) {
  try {
    const { name, category, description, price, discountPrice, stock } = req.body;

    // ── Validaciones ───────────────────────────────────────
    if (!name || !category || price === undefined || stock === undefined) {
      return res.status(400).json({
        error: "Nombre, categoría, precio y stock son obligatorios.",
      });
    }

    if (!["SHOES", "WATCHES"].includes(category.toUpperCase())) {
      return res.status(400).json({ error: "Categoría debe ser SHOES o WATCHES." });
    }

    // Ruta de la imagen subida (si existe)
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const product = await prisma.product.create({
      data: {
        name,
        category: category.toUpperCase(),
        description: description || null,
        price: parseFloat(price),
        discountPrice: discountPrice ? parseFloat(discountPrice) : null,
        stock: parseInt(stock, 10),
        imageUrl,
      },
    });

    return res.status(201).json({ message: "Producto creado exitosamente.", product });
  } catch (error) {
    console.error("Error en createProduct:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

/**
 * PUT /api/admin/products/:id
 * Actualiza un producto existente (precio, stock, descuento, imagen, etc.).
 */
async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, category, description, price, discountPrice, stock } = req.body;

    // Verificar que el producto existe
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    // Construir objeto de actualización dinámico
    const data = {};
    if (name !== undefined) data.name = name;
    if (category !== undefined) {
      if (!["SHOES", "WATCHES"].includes(category.toUpperCase())) {
        return res.status(400).json({ error: "Categoría debe ser SHOES o WATCHES." });
      }
      data.category = category.toUpperCase();
    }
    if (description !== undefined) data.description = description;
    if (price !== undefined) data.price = parseFloat(price);
    if (discountPrice !== undefined) data.discountPrice = discountPrice === "" || discountPrice === null ? null : parseFloat(discountPrice);
    if (stock !== undefined) data.stock = parseInt(stock, 10);

    // Si se sube una nueva imagen, eliminar la anterior
    if (req.file) {
      if (existing.imageUrl) {
        const oldPath = path.join(__dirname, "../../", existing.imageUrl);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      data.imageUrl = `/uploads/${req.file.filename}`;
    }

    const product = await prisma.product.update({ where: { id }, data });

    return res.json({ message: "Producto actualizado exitosamente.", product });
  } catch (error) {
    console.error("Error en updateProduct:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

/**
 * DELETE /api/admin/products/:id
 * Elimina un producto y su imagen asociada.
 */
async function deleteProduct(req, res) {
  try {
    const { id } = req.params;

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    // Eliminar imagen del disco si existe
    if (existing.imageUrl) {
      const imgPath = path.join(__dirname, "../../", existing.imageUrl);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await prisma.product.delete({ where: { id } });

    return res.json({ message: "Producto eliminado exitosamente." });
  } catch (error) {
    console.error("Error en deleteProduct:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

module.exports = { createProduct, updateProduct, deleteProduct };
