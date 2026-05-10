"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const eventController_1 = require("../controllers/eventController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticateToken, eventController_1.getEvents);
router.post('/', auth_1.authenticateToken, eventController_1.createEvent);
exports.default = router;
