"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const externalController_1 = require("../controllers/externalController");
const externalAuth_1 = require("../middleware/externalAuth");
const router = (0, express_1.Router)();
// Public / External API Gateway
router.get('/rooms', externalAuth_1.authenticateExternalKey, externalController_1.getAvailableRooms);
router.post('/concierge', externalAuth_1.authenticateExternalKey, externalController_1.externalConciergeQuery);
exports.default = router;
