"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const staffController_1 = require("../controllers/staffController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticateToken, staffController_1.getSchedules);
router.post('/optimize', auth_1.authenticateToken, staffController_1.generateOptimization);
exports.default = router;
