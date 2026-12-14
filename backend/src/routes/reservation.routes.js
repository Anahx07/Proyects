// ============================================================
//  Routes — Reservas de Clientes
// ============================================================

const { Router } = require("express");
const authenticate = require("../middlewares/auth");
const { createReservation, getMyReservations, cancelReservation } = require("../controllers/reservation.controller");

const router = Router();

// Todas las rutas de reservas requieren autenticación
router.use(authenticate);

// POST   /api/reservations              → crear reserva (descuenta stock)
router.post("/", createReservation);

// GET    /api/reservations              → mis reservas
router.get("/", getMyReservations);

// PATCH  /api/reservations/:id/cancel   → cancelar reserva (devuelve stock)
router.patch("/:id/cancel", cancelReservation);

module.exports = router;
