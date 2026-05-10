"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const financeController_1 = require("../controllers/financeController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/quote', auth_1.authenticateToken, financeController_1.getQuote);
router.post('/bill', auth_1.authenticateToken, financeController_1.processBilling);
exports.default = router;
