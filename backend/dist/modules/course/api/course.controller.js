"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.courseRouter = void 0;
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_service_1 = require("../../../shared/database/database.service");
const auth_middleware_1 = require("../../../shared/middleware/auth.middleware");
const audit_service_1 = require("../../../shared/audit/audit.service");
const router = (0, express_1.Router)();
const db = database_service_1.DatabaseService.getInstance().db;
// Lấy danh sách khóa học của người dùng
router.get('/', auth_middleware_1.authMiddleware, (req, res) => {
    const user = req.user;
    if (user.role === 'LECTURER') {
        const stmt = db.prepare('SELECT * FROM courses WHERE lecturer_id = ? ORDER BY created_at ASC');
        const courses = stmt.all(user.id);
        res.json(courses);
    }
    else if (user.role === 'STUDENT') {
        const stmt = db.prepare(`
      SELECT c.* FROM courses c
      JOIN enrollments e ON c.id = e.course_id
      WHERE e.student_id = ?
      ORDER BY c.created_at ASC
    `);
        const courses = stmt.all(user.id);
        res.json(courses);
    }
    else {
        // ADMIN xem tất cả
        const stmt = db.prepare('SELECT * FROM courses ORDER BY created_at ASC');
        res.json(stmt.all());
    }
});
// Xem toàn bộ danh mục lớp học phần đang mở (kèm trạng thái đã ghi danh của SV)
router.get('/catalog/all', auth_middleware_1.authMiddleware, (req, res) => {
    const courses = db.prepare(`
    SELECT c.*, u.name as lecturer_name
    FROM courses c
    LEFT JOIN users u ON c.lecturer_id = u.id
    ORDER BY c.created_at ASC
  `).all();
    if (req.user.role === 'STUDENT') {
        const enrolledIds = new Set(db.prepare('SELECT course_id FROM enrollments WHERE student_id = ?').all(req.user.id).map((e) => e.course_id));
        res.json(courses.map((c) => ({ ...c, isEnrolled: enrolledIds.has(c.id) })));
        return;
    }
    res.json(courses);
});
// Giảng viên tạo lớp học phần mới
router.post('/', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const { code, title, semester } = req.body;
    if (!code || !title) {
        res.status(400).json({ error: 'Thiếu mã môn hoặc tên môn học' });
        return;
    }
    const id = (0, uuid_1.v4)();
    const lecturerId = req.user.id;
    const createdAt = new Date().toISOString();
    const stmt = db.prepare('INSERT INTO courses (id, code, title, lecturer_id, semester, created_at) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run(id, code, title, lecturerId, semester || 'HK1-2026', createdAt);
    res.status(201).json({ id, code, title, lecturerId, semester, createdAt });
    (0, audit_service_1.recordAudit)(req.user.id, 'CREATE_COURSE', 'COURSE', { courseId: id, code });
});
router.patch('/:id', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const courseId = String(req.params.id);
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId);
    if (!course) {
        res.status(404).json({ error: 'Không tìm thấy lớp học phần' });
        return;
    }
    if (req.user.role === 'LECTURER' && course.lecturer_id !== req.user.id) {
        res.status(403).json({ error: 'Bạn không phụ trách lớp học phần này' });
        return;
    }
    const { code, title, semester } = req.body;
    if (!code || !title || !semester) {
        res.status(400).json({ error: 'Mã môn, tên môn và học kỳ là bắt buộc' });
        return;
    }
    db.prepare('UPDATE courses SET code = ?, title = ?, semester = ? WHERE id = ?').run(code, title, semester, courseId);
    res.json({ ...course, code, title, semester });
});
router.delete('/:id', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const courseId = String(req.params.id);
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId);
    if (!course) {
        res.status(404).json({ error: 'Không tìm thấy lớp học phần' });
        return;
    }
    if (req.user.role === 'LECTURER' && course.lecturer_id !== req.user.id) {
        res.status(403).json({ error: 'Bạn không phụ trách lớp học phần này' });
        return;
    }
    db.exec('BEGIN');
    try {
        for (const sql of [
            'DELETE FROM submissions WHERE assignment_id IN (SELECT id FROM assignments WHERE course_id = ?)',
            'DELETE FROM assignments WHERE course_id = ?',
            'DELETE FROM questions WHERE quiz_id IN (SELECT id FROM quizzes WHERE course_id = ?)',
            'DELETE FROM quiz_attempts WHERE quiz_id IN (SELECT id FROM quizzes WHERE course_id = ?)',
            'DELETE FROM quizzes WHERE course_id = ?',
            'DELETE FROM grades WHERE course_id = ?',
            'DELETE FROM lectures WHERE course_id = ?',
            'DELETE FROM forum_comments WHERE post_id IN (SELECT id FROM forum_posts WHERE course_id = ?)',
            'DELETE FROM forum_posts WHERE course_id = ?',
            'DELETE FROM enrollments WHERE course_id = ?',
            'DELETE FROM courses WHERE id = ?',
        ])
            db.prepare(sql).run(courseId);
        db.exec('COMMIT');
        (0, audit_service_1.recordAudit)(req.user.id, 'DELETE_COURSE', 'COURSE', { courseId });
        res.json({ message: 'Đã xóa lớp học phần' });
    }
    catch (err) {
        db.exec('ROLLBACK');
        res.status(400).json({ error: err.message || 'Không thể xóa lớp học phần' });
    }
});
// Lấy chi tiết lớp học kèm danh sách bài giảng
router.get('/:id', auth_middleware_1.authMiddleware, (req, res) => {
    const courseId = req.params.id;
    const courseStmt = db.prepare('SELECT * FROM courses WHERE id = ?');
    const course = courseStmt.get(courseId);
    if (!course) {
        res.status(404).json({ error: 'Không tìm thấy môn học' });
        return;
    }
    // NFR-05: Sinh viên chỉ xem được tài liệu của lớp học phần đã đăng ký
    if (req.user.role === 'STUDENT') {
        const enrolled = db
            .prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?')
            .get(courseId, req.user.id);
        if (!enrolled) {
            res.status(403).json({ error: 'Forbidden: Bạn chưa ghi danh lớp học phần này' });
            return;
        }
    }
    const lectureStmt = db.prepare('SELECT * FROM lectures WHERE course_id = ? ORDER BY created_at ASC');
    const lectures = lectureStmt.all(courseId);
    res.json({ ...course, lectures });
});
// Giảng viên thêm bài giảng
router.post('/:id/lectures', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const courseId = String(req.params.id);
    const course = db.prepare('SELECT id, lecturer_id FROM courses WHERE id = ?').get(courseId);
    if (!course) {
        res.status(404).json({ error: 'Không tìm thấy lớp học phần' });
        return;
    }
    if (req.user.role === 'LECTURER' && course.lecturer_id !== req.user.id) {
        res.status(403).json({ error: 'Forbidden: Bạn không phụ trách lớp học phần này' });
        return;
    }
    const { title, content, fileUrl } = req.body;
    if (!title) {
        res.status(400).json({ error: 'Thiếu tiêu đề bài giảng' });
        return;
    }
    const id = (0, uuid_1.v4)();
    const createdAt = new Date().toISOString();
    const stmt = db.prepare('INSERT INTO lectures (id, course_id, title, content, file_url, created_at) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run(id, courseId, title, content || '', fileUrl || null, createdAt);
    (0, audit_service_1.recordAudit)(req.user.id, 'CREATE_LECTURE', 'LECTURE', { courseId, lectureId: id });
    res.status(201).json({ id, courseId, title, content, fileUrl, createdAt });
});
// Giảng viên xóa bài giảng
router.delete('/:id/lectures/:lectureId', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const courseId = String(req.params.id);
    const lectureId = String(req.params.lectureId);
    const course = db.prepare('SELECT id, lecturer_id FROM courses WHERE id = ?').get(courseId);
    if (!course) {
        res.status(404).json({ error: 'Không tìm thấy lớp học phần' });
        return;
    }
    if (req.user.role === 'LECTURER' && course.lecturer_id !== req.user.id) {
        res.status(403).json({ error: 'Forbidden: Bạn không phụ trách lớp học phần này' });
        return;
    }
    const info = db.prepare('DELETE FROM lectures WHERE id = ? AND course_id = ?').run(lectureId, courseId);
    if (info.changes === 0) {
        res.status(404).json({ error: 'Không tìm thấy bài giảng để xóa' });
        return;
    }
    (0, audit_service_1.recordAudit)(req.user.id, 'DELETE_LECTURE', 'LECTURE', { courseId, lectureId });
    res.json({ message: 'Đã xóa bài giảng' });
});
// Giảng viên / Admin xem danh sách sinh viên trong lớp học phần
router.get('/:id/students', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const courseId = String(req.params.id);
    const course = db.prepare('SELECT id, lecturer_id FROM courses WHERE id = ?').get(courseId);
    if (!course) {
        res.status(404).json({ error: 'Không tìm thấy lớp học phần' });
        return;
    }
    if (req.user.role === 'LECTURER' && course.lecturer_id !== req.user.id) {
        res.status(403).json({ error: 'Forbidden: Bạn không phụ trách lớp học phần này' });
        return;
    }
    const students = db.prepare(`
    SELECT u.id, u.code, u.name, u.email, u.department, e.enrolled_at
    FROM enrollments e
    JOIN users u ON e.student_id = u.id
    WHERE e.course_id = ?
    ORDER BY u.code ASC
  `).all(courseId);
    res.json(students);
});
// Sinh viên tự đăng ký hoặc Giảng viên/Admin ghi danh sinh viên vào lớp học
router.post('/:id/enroll', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('STUDENT', 'LECTURER', 'ADMIN'), (req, res) => {
    const courseId = req.params.id;
    let targetStudentId = req.user.id;
    if (req.user.role === 'LECTURER' || req.user.role === 'ADMIN') {
        const { studentId, email, code } = req.body || {};
        if (studentId) {
            targetStudentId = studentId;
        }
        else if (email || code) {
            const student = db.prepare("SELECT id FROM users WHERE role = 'STUDENT' AND (email = ? OR code = ?)").get(email || '', code || '');
            if (!student) {
                res.status(404).json({ error: 'Không tìm thấy sinh viên phù hợp' });
                return;
            }
            targetStudentId = student.id;
        }
        else {
            res.status(400).json({ error: 'Vui lòng chọn hoặc nhập mã/email sinh viên' });
            return;
        }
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
    try {
        const stmt = db.prepare('INSERT INTO enrollments (id, course_id, student_id, enrolled_at) VALUES (?, ?, ?, ?)');
        stmt.run((0, uuid_1.v4)(), courseId, targetStudentId, new Date().toISOString());
        res.status(201).json({ message: 'Ghi danh lớp học phần thành công' });
    }
    catch (err) {
        res.status(409).json({ error: 'Sinh viên đã được ghi danh vào lớp học phần này rồi' });
    }
});
exports.courseRouter = router;
