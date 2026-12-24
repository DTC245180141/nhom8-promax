"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.quizRouter = void 0;
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_service_1 = require("../../../shared/database/database.service");
const auth_middleware_1 = require("../../../shared/middleware/auth.middleware");
const event_bus_1 = require("../../../shared/events/event-bus");
const audit_service_1 = require("../../../shared/audit/audit.service");
const router = (0, express_1.Router)();
const db = database_service_1.DatabaseService.getInstance().db;
const eventBus = event_bus_1.InMemoryEventBus.getInstance();
// Lấy danh sách bài kiểm tra theo khóa học
router.get('/course/:courseId', auth_middleware_1.authMiddleware, (req, res) => {
    const courseId = String(req.params.courseId);
    if (req.user.role === 'STUDENT') {
        const enrolled = db.prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?').get(courseId, req.user.id);
        if (!enrolled) {
            res.status(403).json({ error: 'Forbidden: Bạn chưa ghi danh lớp học phần này' });
            return;
        }
    }
    const stmt = db.prepare('SELECT id, course_id, title, duration_minutes, is_published, created_at FROM quizzes WHERE course_id = ?');
    const quizzes = stmt.all(courseId);
    // Nếu là sinh viên, kiểm tra đã nộp/làm bài chưa
    if (req.user.role === 'STUDENT') {
        const attemptStmt = db.prepare('SELECT id, score, started_at, submitted_at, status FROM quiz_attempts WHERE quiz_id = ? AND student_id = ?');
        const result = quizzes.map((q) => {
            const attempt = attemptStmt.get(q.id, req.user.id);
            return { ...q, attempt };
        });
        res.json(result);
        return;
    }
    res.json(quizzes);
});
// Giảng viên tạo đề kiểm tra và câu hỏi
router.post('/', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const { courseId, title, durationMinutes, questions } = req.body;
    if (!courseId || !title || !durationMinutes || !Array.isArray(questions) || questions.length === 0) {
        res.status(400).json({ error: 'Thiếu thông tin bài kiểm tra hoặc danh sách câu hỏi' });
        return;
    }
    if (!Number.isFinite(Number(durationMinutes)) || Number(durationMinutes) <= 0) {
        res.status(400).json({ error: 'Thời lượng làm bài phải lớn hơn 0 phút' });
        return;
    }
    for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q?.content || !Array.isArray(q.options) || q.options.length < 2) {
            res.status(400).json({ error: `Câu hỏi ${i + 1} phải có nội dung và ít nhất 2 lựa chọn` });
            return;
        }
        const idx = Number(q.correctOptionIndex);
        if (!Number.isInteger(idx) || idx < 0 || idx >= q.options.length) {
            res.status(400).json({ error: `Chỉ số đáp án đúng của câu hỏi ${i + 1} không hợp lệ` });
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
    const quizId = (0, uuid_1.v4)();
    const createdAt = new Date().toISOString();
    // Bắt đầu Transaction
    db.exec('BEGIN TRANSACTION;');
    try {
        const qStmt = db.prepare('INSERT INTO quizzes (id, course_id, title, duration_minutes, created_at) VALUES (?, ?, ?, ?, ?)');
        qStmt.run(quizId, courseId, title, durationMinutes, createdAt);
        const questionStmt = db.prepare(`
      INSERT INTO questions (id, quiz_id, content, options_json, correct_option_index)
      VALUES (?, ?, ?, ?, ?)
    `);
        for (const q of questions) {
            questionStmt.run((0, uuid_1.v4)(), quizId, q.content, JSON.stringify(q.options), q.correctOptionIndex);
        }
        db.exec('COMMIT;');
        (0, audit_service_1.recordAudit)(req.user.id, 'CREATE_QUIZ', 'QUIZ', { courseId, quizId });
        res.status(201).json({ id: quizId, courseId, title, durationMinutes, questionCount: questions.length, createdAt });
    }
    catch (error) {
        db.exec('ROLLBACK;');
        res.status(500).json({ error: 'Lỗi khi tạo đề kiểm tra: ' + error.message });
    }
});
// Sinh viên lấy đề kiểm tra để làm (Ẩn đáp án đúng)
router.get('/:id/take', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('STUDENT'), (req, res) => {
    const quizId = req.params.id;
    const studentId = req.user.id;
    const quizStmt = db.prepare('SELECT * FROM quizzes WHERE id = ?');
    const quiz = quizStmt.get(quizId);
    if (!quiz) {
        res.status(404).json({ error: 'Không tìm thấy bài kiểm tra' });
        return;
    }
    const enrolled = db.prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?').get(quiz.course_id, studentId);
    if (!enrolled) {
        res.status(403).json({ error: 'Forbidden: Bạn chưa ghi danh lớp học phần này' });
        return;
    }
    // Kiểm tra attempt đã submit chưa
    const attemptStmt = db.prepare('SELECT * FROM quiz_attempts WHERE quiz_id = ? AND student_id = ?');
    const existingAttempt = attemptStmt.get(quizId, studentId);
    if (existingAttempt && existingAttempt.status === 'SUBMITTED') {
        res.status(400).json({ error: 'Bạn đã hoàn thành bài thi này rồi', score: existingAttempt.score });
        return;
    }
    // Khởi tạo attempt nếu chưa có
    let attemptRecord = existingAttempt;
    if (!attemptRecord) {
        const attemptId = (0, uuid_1.v4)();
        const startedAt = new Date().toISOString();
        const insertAttempt = db.prepare(`
      INSERT INTO quiz_attempts (id, quiz_id, student_id, answers_json, started_at, status, version)
      VALUES (?, ?, ?, ?, ?, 'IN_PROGRESS', 1)
    `);
        insertAttempt.run(attemptId, quizId, studentId, JSON.stringify({}), startedAt);
        attemptRecord = { id: attemptId, answers_json: '{}', started_at: startedAt, version: 1, status: 'IN_PROGRESS' };
    }
    // Tính thời gian còn lại (giây) để đồng bộ đồng hồ khi khôi phục phiên thi
    const elapsedSeconds = Math.floor((Date.now() - new Date(attemptRecord.started_at).getTime()) / 1000);
    const totalSeconds = quiz.duration_minutes * 60;
    const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
    let savedAnswers = {};
    try {
        savedAnswers = JSON.parse(attemptRecord.answers_json || '{}');
    }
    catch {
        savedAnswers = {};
    }
    // Lấy câu hỏi và ẩn correct_option_index
    const qStmt = db.prepare('SELECT id, content, options_json FROM questions WHERE quiz_id = ?');
    const questions = qStmt.all(quizId).map((q) => ({
        id: q.id,
        content: q.content,
        options: JSON.parse(q.options_json),
    }));
    res.json({
        quiz: {
            id: quiz.id,
            title: quiz.title,
            durationMinutes: quiz.duration_minutes,
        },
        attempt: {
            id: attemptRecord.id,
            version: attemptRecord.version,
            startedAt: attemptRecord.started_at,
            remainingSeconds,
            savedAnswers,
        },
        questions,
    });
});
// Lưu nháp bài thi định kỳ (Phục hồi bài làm khi lỗi mạng/reload trang - QAS-02)
router.put('/:id/draft', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('STUDENT'), (req, res) => {
    const quizId = req.params.id;
    const studentId = req.user.id;
    const { answers } = req.body;
    const attempt = db.prepare('SELECT * FROM quiz_attempts WHERE quiz_id = ? AND student_id = ?').get(quizId, studentId);
    if (!attempt) {
        res.status(404).json({ error: 'Không tìm thấy phiên làm bài' });
        return;
    }
    if (attempt.status === 'SUBMITTED') {
        res.status(400).json({ error: 'Bài thi đã nộp, không thể lưu nháp' });
        return;
    }
    const savedAt = new Date().toISOString();
    db.prepare('UPDATE quiz_attempts SET answers_json = ? WHERE id = ? AND status = ?').run(JSON.stringify(answers || {}), attempt.id, 'IN_PROGRESS');
    res.json({ message: 'Đã lưu nháp bài thi', savedAt });
});
// Sinh viên xem kết quả & đáp án sau khi đã nộp bài
router.get('/:id/result', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('STUDENT'), (req, res) => {
    const quizId = req.params.id;
    const studentId = req.user.id;
    const quiz = db.prepare('SELECT id, title, duration_minutes FROM quizzes WHERE id = ?').get(quizId);
    const attempt = db.prepare('SELECT * FROM quiz_attempts WHERE quiz_id = ? AND student_id = ?').get(quizId, studentId);
    if (!quiz || !attempt || attempt.status !== 'SUBMITTED') {
        res.status(404).json({ error: 'Chưa có kết quả bài thi đã nộp' });
        return;
    }
    const studentAnswers = JSON.parse(attempt.answers_json || '{}');
    const questions = db.prepare('SELECT id, content, options_json, correct_option_index FROM questions WHERE quiz_id = ?').all(quizId).map((q) => ({
        id: q.id,
        content: q.content,
        options: JSON.parse(q.options_json),
        correctOptionIndex: q.correct_option_index,
        selectedOptionIndex: studentAnswers[q.id] ?? null,
    }));
    res.json({
        quiz,
        attempt: {
            score: attempt.score,
            startedAt: attempt.started_at,
            submittedAt: attempt.submitted_at,
            version: attempt.version,
        },
        questions,
    });
});
// Giảng viên xem danh sách lượt làm bài và điểm của sinh viên
router.get('/:id/attempts', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('LECTURER', 'ADMIN'), (req, res) => {
    const quizId = String(req.params.id);
    const quiz = db.prepare('SELECT q.id, c.lecturer_id FROM quizzes q JOIN courses c ON c.id = q.course_id WHERE q.id = ?').get(quizId);
    if (!quiz) {
        res.status(404).json({ error: 'Không tìm thấy bài kiểm tra' });
        return;
    }
    if (req.user.role === 'LECTURER' && quiz.lecturer_id !== req.user.id) {
        res.status(403).json({ error: 'Forbidden: Bạn không phụ trách lớp học phần này' });
        return;
    }
    const attempts = db.prepare(`
    SELECT qa.id, qa.score, qa.started_at, qa.submitted_at, qa.status, qa.version, u.code as student_code, u.name as student_name
    FROM quiz_attempts qa
    JOIN users u ON qa.student_id = u.id
    WHERE qa.quiz_id = ?
    ORDER BY qa.submitted_at DESC
  `).all(quizId);
    res.json(attempts);
});
// Sinh viên nộp bài thi trắc nghiệm (Chấm điểm tự động, Idempotency Key & Optimistic Locking)
router.post('/:id/submit', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('STUDENT'), (req, res) => {
    const quizId = req.params.id;
    const studentId = req.user.id;
    const { answers } = req.body; // Map: { [questionId: string]: number }
    const idempotencyKey = req.header('X-Idempotency-Key');
    const endpointKey = `/api/quizzes/${quizId}/submit`;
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
    const attemptStmt = db.prepare('SELECT * FROM quiz_attempts WHERE quiz_id = ? AND student_id = ?');
    const attempt = attemptStmt.get(quizId, studentId);
    if (!attempt) {
        res.status(404).json({ error: 'Không tìm thấy phiên làm bài của bạn' });
        return;
    }
    if (attempt.status === 'SUBMITTED') {
        res.status(400).json({ error: 'Bài thi đã được nộp trước đó', score: attempt.score });
        return;
    }
    // Tính điểm tự động
    const qStmt = db.prepare('SELECT id, correct_option_index FROM questions WHERE quiz_id = ?');
    const questions = qStmt.all(quizId);
    let correctCount = 0;
    for (const q of questions) {
        const studentChoice = answers?.[q.id];
        if (studentChoice !== undefined && studentChoice === q.correct_option_index) {
            correctCount++;
        }
    }
    const totalQuestions = questions.length;
    const score = totalQuestions > 0 ? Number(((correctCount / totalQuestions) * 10).toFixed(2)) : 0;
    const submittedAt = new Date().toISOString();
    // Cập nhật với Optimistic Concurrency Control (Version check)
    const updateStmt = db.prepare(`
    UPDATE quiz_attempts
    SET answers_json = ?, score = ?, submitted_at = ?, status = 'SUBMITTED', version = version + 1
    WHERE id = ? AND version = ?
  `);
    const info = updateStmt.run(JSON.stringify(answers || {}), score, submittedAt, attempt.id, attempt.version);
    if (info.changes === 0) {
        res.status(409).json({ error: 'Xung đột phiên làm bài: Dữ liệu đã thay đổi. Vui lòng kiểm tra lại.' });
        return;
    }
    // Bắn Domain Event để phân hệ Grading và Notification đồng bộ
    eventBus.publish({
        eventName: 'QuizSubmitted',
        occurredOn: new Date(),
        payload: { quizId, studentId, score, submittedAt },
    });
    const responseBody = {
        message: 'Nộp bài thi thành công',
        score,
        correctCount,
        totalQuestions,
        submittedAt,
    };
    if (idempotencyKey) {
        try {
            db.prepare(`
        INSERT OR IGNORE INTO idempotency_keys (key, endpoint, user_id, response_status, response_body, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(idempotencyKey, endpointKey, studentId, 200, JSON.stringify(responseBody), submittedAt);
        }
        catch {
            // Ignore concurrent insert
        }
    }
    res.json(responseBody);
});
exports.quizRouter = router;
