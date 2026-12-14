// ============================================================
//  Controller — Sistema de Reservas (Core del negocio)
// ============================================================

const prisma = require("../lib/prisma");

/**
 * POST /api/reservations
 * Crea una reserva, descuenta stock automáticamente.
 * Solo usuarios autenticados (CLIENT).
 */
async function createReservation(req, res) {
  try {
    const userId = req.user.id;
    const { productId, quantity, deliveryAddress, phoneNumber } = req.body;

    // ── Validaciones ───────────────────────────────────────
    if (!productId || !quantity || !deliveryAddress || !phoneNumber) {
      return res.status(400).json({
        error: "productId, quantity, deliveryAddress y phoneNumber son obligatorios.",
      });
    }

    const qty = parseInt(quantity, 10);
    if (qty <= 0) {
      return res.status(400).json({ error: "La cantidad debe ser mayor a 0." });
    }

    // ── Transacción atómica: verificar stock → descontar → crear reserva ──
    const result = await prisma.$transaction(async (tx) => {
      // 1. Obtener producto con bloqueo implícito dentro de la transacción
      const product = await tx.product.findUnique({ where: { id: productId } });

      if (!product) {
        throw { status: 404, message: "Producto no encontrado." };
      }

      if (product.stock < qty) {
        throw {
          status: 400,
          message: `Stock insuficiente. Disponible: ${product.stock}, solicitado: ${qty}.`,
        };
      }

      // 2. Descontar stock
      await tx.product.update({
        where: { id: productId },
        data: { stock: { decrement: qty } },
      });

      // 3. Crear la reserva
      const reservation = await tx.reservation.create({
        data: {
          userId,
          productId,
          quantity: qty,
          deliveryAddress,
          phoneNumber,
          status: "CONFIRMED",
        },
        include: {
          product: { select: { name: true, price: true, discountPrice: true, imageUrl: true } },
        },
      });

      return reservation;
    });

    return res.status(201).json({ message: "Reserva creada exitosamente.", reservation: result });
  } catch (error) {
    // Errores controlados lanzados dentro de la transacción
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error("Error en createReservation:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

/**
 * GET /api/reservations
 * Lista las reservas del usuario autenticado.
 */
async function getMyReservations(req, res) {
  try {
    const userId = req.user.id;

    const reservations = await prisma.reservation.findMany({
      where: { userId },
      include: {
        product: { select: { name: true, category: true, price: true, discountPrice: true, imageUrl: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ count: reservations.length, reservations });
  } catch (error) {
    console.error("Error en getMyReservations:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

/**
 * PATCH /api/reservations/:id/cancel
 * Cancela una reserva y devuelve el stock al producto.
 */
async function cancelReservation(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await prisma.$transaction(async (tx) => {
      const reservation = await tx.reservation.findUnique({ where: { id } });

      if (!reservation) {
        throw { status: 404, message: "Reserva no encontrada." };
      }

      if (reservation.userId !== userId && req.user.role !== "ADMIN") {
        throw { status: 403, message: "No tienes permiso para cancelar esta reserva." };
      }

      if (reservation.status === "CANCELLED") {
        throw { status: 400, message: "La reserva ya fue cancelada." };
      }

      // 1. Devolver stock
      await tx.product.update({
        where: { id: reservation.productId },
        data: { stock: { increment: reservation.quantity } },
      });

      // 2. Marcar como cancelada
      const updated = await tx.reservation.update({
        where: { id },
        data: { status: "CANCELLED" },
      });

      return updated;
    });

    return res.json({ message: "Reserva cancelada. Stock restaurado.", reservation: result });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error("Error en cancelReservation:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

/**
 * GET /api/admin/reservations
 * Lista TODAS las reservas (solo ADMIN).
 */
async function getAllReservations(req, res) {
  try {
    const reservations = await prisma.reservation.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        product: { select: { name: true, category: true, price: true, imageUrl: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ count: reservations.length, reservations });
  } catch (error) {
    console.error("Error en getAllReservations:", error);
    return res.status(500).json({ error: "Error interno del servidor." });
  }
}

module.exports = { createReservation, getMyReservations, cancelReservation, getAllReservations };
