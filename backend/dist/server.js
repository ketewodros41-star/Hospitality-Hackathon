"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
console.log('--- SERVER STARTING ---');
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_1 = __importDefault(require("./routes/auth"));
const guestRoutes_1 = __importDefault(require("./routes/guestRoutes"));
const reservationRoutes_1 = __importDefault(require("./routes/reservationRoutes"));
const aiRoutes_1 = __importDefault(require("./routes/aiRoutes"));
const staffRoutes_1 = __importDefault(require("./routes/staffRoutes"));
const maintenanceRoutes_1 = __importDefault(require("./routes/maintenanceRoutes"));
const eventRoutes_1 = __importDefault(require("./routes/eventRoutes"));
const financeRoutes_1 = __importDefault(require("./routes/financeRoutes"));
const externalRoutes_1 = __importDefault(require("./routes/externalRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
app.use('/auth', auth_1.default);
app.use('/guests', guestRoutes_1.default);
app.use('/reservations', reservationRoutes_1.default);
app.use('/ai', aiRoutes_1.default);
app.use('/staff', staffRoutes_1.default);
app.use('/maintenance', maintenanceRoutes_1.default);
app.use('/events', eventRoutes_1.default);
app.use('/finance', financeRoutes_1.default);
app.use('/api/external/v1', externalRoutes_1.default);
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
exports.default = app;
