"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchRouter = void 0;
const express_1 = require("express");
const database_service_1 = require("../../../shared/database/database.service");
const auth_middleware_1 = require("../../../shared/middleware/auth.middleware");
const router = (0, express_1.Router)();
const db = database_service_1.DatabaseService.getInstance().db;
router.get('/', auth_middleware_1.authMiddleware, (req, res) => {
    const query = String(req.query.q || '').trim();
    if (query.length < 2) {
        res.status(400).json({ error: 'Từ khóa tìm kiếm phải có ít nhất 2 ký tự' });
        return;
    }
    const like = `%${query}%`;
    const courses = db.prepare(`SELECT id, code, title, semester, 'COURSE' AS type FROM courses WHERE code LIKE ? OR title LIKE ? LIMIT 10`).all(like, like);
    const assignments = db.prepare(`SELECT a.id, a.title, a.deadline, c.code AS course_code, 'ASSIGNMENT' AS type FROM assignments a JOIN courses c ON c.id = a.course_id WHERE a.title LIKE ? OR a.description LIKE ? LIMIT 10`).all(like, like);
    const students = req.user.role === 'STUDENT' ? [] : db.prepare(`SELECT id, code, name, email, role, 'USER' AS type FROM users WHERE code LIKE ? OR name LIKE ? OR email LIKE ? LIMIT 10`).all(like, like, like);
    res.json({ query, results: [...courses, ...assignments, ...students] });
});
exports.searchRouter = router;
