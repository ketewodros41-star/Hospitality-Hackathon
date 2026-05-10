"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const guestController_1 = require("../controllers/guestController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticateToken, guestController_1.getGuests);
router.post('/', auth_1.authenticateToken, guestController_1.createGuest);
exports.default = router;
