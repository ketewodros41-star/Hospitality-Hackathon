"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
// Mock login for Phase 1
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    // In a real app, verify credentials against the database
    // For Phase 1, we'll use a mock hotel ID and admin role
    if (username === 'maza@gmail.com' && password === '123456') {
        const user = {
            id: 'admin-id',
            role: 'admin',
            hotelId: 'mock-hotel-id' // Initial tenant ID for testing
        };
        const token = jsonwebtoken_1.default.sign(user, JWT_SECRET, { expiresIn: '1h' });
        return res.json({ token, user });
    }
    return res.status(401).json({ message: 'Invalid credentials' });
});
exports.default = router;
