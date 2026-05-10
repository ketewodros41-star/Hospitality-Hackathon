"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const reservationController_1 = require("../controllers/reservationController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticateToken, reservationController_1.getReservations);
router.post('/', auth_1.authenticateToken, reservationController_1.createReservation);
exports.default = router;
