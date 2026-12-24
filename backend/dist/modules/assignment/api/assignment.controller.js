"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assignmentRouter = void 0;
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_service_1 = require("../../../shared/database/database.service");
const auth_middleware_1 = require("../../../shared/middleware/auth.middleware");
const event_bus_1 = require("../../../shared/events/event-bus");
const audit_service_1 = require("../../../shared/audit/audit.service");
const router = (0, express_1.Router)();
const db = database_service_1.DatabaseService.getInstance().db;
const eventBus = event_bus_1.InMemoryEventBus.getInstance();
// Lấy danh sách bài tập theo khóa học
router.get('/course/:courseId', auth_middleware_1.authMiddleware, (req, res) => {
    const courseId = String(req.params.courseId);
    if (req.user.role === 'STUDENT') {
        const enrolled = db.prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?').get(courseId, req.user.id);
        if (!enrolled) {
            res.status(403).json({ error: 'Forbidden: Bạn chưa ghi danh lớp học phần này' });
            return;
        }
    }
    const stmt = db.prepare('SELECT * FROM assignments WHERE course_id = ? ORDER BY deadline ASC');
    const assignments = stmt.all(courseId);
    // Nếu là sinh viên, lấy kèm trạng thái nộp bài cá nhân
    if (req.user.role === 'STUDENT') {
        const subStmt = db.prepare('SELECT * FROM submissions WHERE assignment_id = ? AND student_id = ?');
        const result = assignments.map((a) => {
            const submission = subStmt.get(a.id, req.user.id);
            return { ...a, submission };
        });
        res.json(result);
        return;
    }
    res.json(assignments);
});
// Giảng viên tạo bài tập mới
router.post('/', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const { courseId, title, description, deadline } = req.body;
    if (!courseId || !title || !deadline) {
        res.status(400).json({ error: 'Thiếu thông tin bài tập' });
        return;
    }
    const course = db.prepare('SELECT id, lecturer_id FROM courses WHERE id = ?').get(courseId);
    if (!course) {
        res.status(404).json({ error: 'Không tìm thấy lớp học phần' });
        return;
    }
    if (req.user.role === 'LECTURER' && course.lecturer_id !== req.user.id) {
        res.status(403).json({ error: 'Forbidden: Bạn không phụ trách lớp học phần này' });
        return;
    }
    const id = (0, uuid_1.v4)();
    const createdAt = new Date().toISOString();
    const stmt = db.prepare('INSERT INTO assignments (id, course_id, title, description, deadline, created_at) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run(id, courseId, title, description || '', deadline, createdAt);
    (0, audit_service_1.recordAudit)(req.user.id, 'CREATE_ASSIGNMENT', 'ASSIGNMENT', { courseId, assignmentId: id });
    // Bắn Domain Event thông báo bài tập mới
    eventBus.publish({
        eventName: 'AssignmentCreated',
        occurredOn: new Date(),
        payload: { assignmentId: id, courseId, title, deadline },
    });
    res.status(201).json({ id, courseId, title, description, deadline, createdAt });
});
// Sinh viên nộp bài tập (Có xử lý Idempotency Key & Optimistic Locking qua version)
router.post('/:id/submit', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('STUDENT'), (req, res) => {
    const assignmentId = req.params.id;
    const studentId = req.user.id;
    const { fileUrl, submittedText, expectedVersion } = req.body;
    const idempotencyKey = req.header('X-Idempotency-Key');
    const endpointKey = `/api/assignments/${assignmentId}/submit`;
    if (idempotencyKey) {
        const saved = db
            .prepare('SELECT response_status, response_body FROM idempotency_keys WHERE key = ? AND endpoint = ? AND user_id = ?')
            .get(idempotencyKey, endpointKey, studentId);
        if (saved) {
            const parsedBody = JSON.parse(saved.response_body);
            res.status(saved.response_status).json({ ...parsedBody, idempotentReplay: true });
            return;
        }
    }
    const assignment = db.prepare('SELECT id, course_id FROM assignments WHERE id = ?').get(assignmentId);
    if (!assignment) {
        res.status(404).json({ error: 'Không tìm thấy bài tập' });
        return;
    }
    const enrolled = db.prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?').get(assignment.course_id, studentId);
    if (!enrolled) {
        res.status(403).json({ error: 'Forbidden: Bạn chưa ghi danh lớp học phần này' });
        return;
    }
    const now = new Date().toISOString();
    const existingStmt = db.prepare('SELECT * FROM submissions WHERE assignment_id = ? AND student_id = ?');
    const existing = existingStmt.get(assignmentId, studentId);
    const saveIdempotency = (status, body) => {
        if (!idempotencyKey)
            return;
        try {
            db.prepare(`
        INSERT OR IGNORE INTO idempotency_keys (key, endpoint, user_id, response_status, response_body, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(idempotencyKey, endpointKey, studentId, status, JSON.stringify(body), now);
        }
        catch {
            // Ignore concurrent insert of same key
        }
    };
    if (existing) {
        // Kiểm tra Optimistic Locking qua version (ưu tiên expectedVersion nếu client gửi lên)
        const targetVersion = expectedVersion !== undefined ? Number(expectedVersion) : existing.version;
        if (Number.isNaN(targetVersion) || targetVersion !== existing.version) {
            res.status(409).json({
                error: `Tranh chấp đồng thời (409 Conflict): Phiên bản bài nộp hiện tại là v${existing.version}, yêu cầu gửi lên v${expectedVersion}. Vui lòng tải lại trước khi cập nhật.`,
                currentVersion: existing.version,
            });
            return;
        }
        const newVersion = existing.version + 1;
        const updateStmt = db.prepare(`
      UPDATE submissions
      SET file_url = ?, submitted_text = ?, submitted_at = ?, status = 'SUBMITTED', version = ?
      WHERE id = ? AND version = ?
    `);
        const info = updateStmt.run(fileUrl || null, submittedText || '', now, newVersion, existing.id, targetVersion);
        if (info.changes === 0) {
            res.status(409).json({ error: 'Tranh chấp đồng thời: Phiên nộp bài đã được cập nhật từ thiết bị khác. Vui lòng thử lại.' });
            return;
        }
        eventBus.publish({
            eventName: 'AssignmentSubmitted',
            occurredOn: new Date(),
            payload: { submissionId: existing.id, assignmentId, studentId, version: newVersion, submittedAt: now },
        });
        const body = { message: 'Cập nhật bài nộp thành công', submissionId: existing.id, version: newVersion };
        saveIdempotency(200, body);
        res.json(body);
    }
    else {
        if (expectedVersion !== undefined && Number(expectedVersion) !== 0) {
            res.status(409).json({ error: 'Tranh chấp đồng thời: Trạng thái bài nộp đã thay đổi.' });
            return;
        }
        // Thêm mới bài nộp (bắt lỗi UNIQUE khi nhiều luồng race insert lần đầu)
        const subId = (0, uuid_1.v4)();
        try {
            const insertStmt = db.prepare(`
        INSERT INTO submissions (id, assignment_id, student_id, file_url, submitted_text, submitted_at, status, version)
        VALUES (?, ?, ?, ?, ?, ?, 'SUBMITTED', 1)
      `);
            insertStmt.run(subId, assignmentId, studentId, fileUrl || null, submittedText || '', now);
        }
        catch {
            res.status(409).json({ error: 'Tranh chấp đồng thời khi tạo bài nộp mới. Vui lòng thử lại.' });
            return;
        }
        eventBus.publish({
            eventName: 'AssignmentSubmitted',
            occurredOn: new Date(),
            payload: { submissionId: subId, assignmentId, studentId, version: 1, submittedAt: now },
        });
        const body = { message: 'Nộp bài tập thành công', submissionId: subId, version: 1 };
        saveIdempotency(201, body);
        res.status(201).json(body);
    }
});
// Giảng viên xem danh sách bài nộp của sinh viên
router.get('/:id/submissions', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const assignmentId = String(req.params.id);
    const assignment = db.prepare('SELECT a.id, c.lecturer_id FROM assignments a JOIN courses c ON c.id = a.course_id WHERE a.id = ?').get(assignmentId);
    if (!assignment) {
        res.status(404).json({ error: 'Không tìm thấy bài tập' });
        return;
    }
    if (req.user.role === 'LECTURER' && assignment.lecturer_id !== req.user.id) {
        res.status(403).json({ error: 'Forbidden: Bạn không phụ trách lớp học phần này' });
        return;
    }
    const stmt = db.prepare(`
    SELECT s.*, u.name as student_name, u.code as student_code
    FROM submissions s
    JOIN users u ON s.student_id = u.id
    WHERE s.assignment_id = ?
    ORDER BY s.submitted_at DESC
  `);
    const submissions = stmt.all(assignmentId);
    res.json(submissions);
});
exports.assignmentRouter = router;
