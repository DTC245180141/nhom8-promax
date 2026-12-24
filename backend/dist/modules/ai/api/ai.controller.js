"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiRouter = void 0;
const express_1 = require("express");
const database_service_1 = require("../../../shared/database/database.service");
const auth_middleware_1 = require("../../../shared/middleware/auth.middleware");
const router = (0, express_1.Router)();
const db = database_service_1.DatabaseService.getInstance().db;
// Trợ lý học tập nội bộ, dùng dữ liệu LMS để tạo khuyến nghị có thể giải thích.
// Không gọi dịch vụ AI bên ngoài nên không cần API key và không làm lộ dữ liệu sinh viên.
router.get('/study-plan', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('STUDENT'), (req, res) => {
    const studentId = req.user.id;
    const grades = db.prepare(`
    SELECT g.score, g.item_type, c.code AS course_code, c.title AS course_title
    FROM grades g JOIN courses c ON c.id = g.course_id
    WHERE g.student_id = ? ORDER BY g.graded_at DESC
  `).all(studentId);
    const upcoming = db.prepare(`
    SELECT a.title, a.deadline, c.code AS course_code
    FROM assignments a
    JOIN enrollments e ON e.course_id = a.course_id AND e.student_id = ?
    LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student_id = ?
    JOIN courses c ON c.id = a.course_id
    WHERE s.id IS NULL ORDER BY a.deadline ASC
  `).all(studentId, studentId);
    const average = grades.length ? Number((grades.reduce((sum, item) => sum + Number(item.score), 0) / grades.length).toFixed(2)) : null;
    const weak = grades.filter((item) => Number(item.score) < 5).slice(0, 3);
    const recommendations = [];
    if (!grades.length)
        recommendations.push('Hãy hoàn thành bài Quiz đầu tiên để hệ thống đánh giá tiến độ học tập.');
    if (average !== null && average < 5)
        recommendations.push('Ưu tiên ôn lại các nội dung có điểm dưới 5 và đặt mục tiêu tối thiểu 30 phút mỗi ngày.');
    if (weak.length)
        recommendations.push(`Ôn tập lại ${weak.map((item) => `${item.course_code} (${item.item_type})`).join(', ')} trước khi làm bài tiếp theo.`);
    if (upcoming.length)
        recommendations.push(`Hoàn thành bài gần nhất: ${upcoming[0].title} (${upcoming[0].course_code}).`);
    if (!recommendations.length)
        recommendations.push('Tiến độ tốt. Hãy duy trì lịch ôn tập và hoàn thành bài trước hạn ít nhất 24 giờ.');
    res.json({
        generatedBy: 'U-LMS Study Advisor',
        generatedAt: new Date().toISOString(),
        average,
        gradeCount: grades.length,
        upcomingAssignments: upcoming.slice(0, 5),
        riskLevel: average === null || average < 5 ? 'HIGH' : average < 7 ? 'MEDIUM' : 'LOW',
        recommendations,
    });
});
exports.aiRouter = router;
