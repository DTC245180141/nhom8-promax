"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminRouter = void 0;
const express_1 = require("express");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const database_service_1 = require("../../../shared/database/database.service");
const auth_middleware_1 = require("../../../shared/middleware/auth.middleware");
const audit_service_1 = require("../../../shared/audit/audit.service");
const router = (0, express_1.Router)();
const db = database_service_1.DatabaseService.getInstance().db;
router.get('/activity', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('ADMIN'), (req, res) => {
    const rows = db.prepare(`
    SELECT a.*, u.name AS user_name, u.email AS user_email
    FROM audit_logs a LEFT JOIN users u ON u.id = a.user_id
    ORDER BY a.created_at DESC LIMIT 200
  `).all();
    res.json(rows);
});
router.post('/backup', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('ADMIN'), (req, res) => {
    const source = process.env.ULMS_DATABASE_PATH || path_1.default.resolve(__dirname, '../../../../ulms_database.sqlite');
    const backupDir = path_1.default.resolve(path_1.default.dirname(source), 'backups');
    fs_1.default.mkdirSync(backupDir, { recursive: true });
    const filename = `ulms-${new Date().toISOString().replace(/[:.]/g, '-')}.sqlite`;
    const target = path_1.default.join(backupDir, filename);
    fs_1.default.copyFileSync(source, target);
    (0, audit_service_1.recordAudit)(req.user.id, 'BACKUP_DATABASE', 'DATABASE', { filename, sizeBytes: fs_1.default.statSync(target).size });
    res.status(201).json({ message: 'Đã sao lưu database', filename, path: target, sizeBytes: fs_1.default.statSync(target).size });
});
exports.adminRouter = router;
