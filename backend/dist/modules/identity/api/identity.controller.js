"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.identityRouter = void 0;
const express_1 = require("express");
const identity_service_1 = require("../application/identity.service");
const identity_repository_1 = require("../infrastructure/identity.repository");
const auth_middleware_1 = require("../../../shared/middleware/auth.middleware");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const audit_service_1 = require("../../../shared/audit/audit.service");
const router = (0, express_1.Router)();
const repo = new identity_repository_1.IdentityRepository();
const service = new identity_service_1.IdentityService(repo);
router.post('/register', async (req, res) => {
    try {
        const { code, name, email, password, role, department } = req.body;
        if (!code || !name || !email || !password || !role) {
            res.status(400).json({ error: 'Vui lòng cung cấp đầy đủ thông tin' });
            return;
        }
        if (!['STUDENT', 'LECTURER', 'ADMIN'].includes(role)) {
            res.status(400).json({ error: 'Vai trò không hợp lệ' });
            return;
        }
        // NFR-05: Chỉ Admin đã xác thực mới được tạo tài khoản LECTURER hoặc ADMIN
        if (role !== 'STUDENT') {
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                res.status(403).json({ error: 'Forbidden: Tự đăng ký chỉ hỗ trợ vai trò STUDENT' });
                return;
            }
            try {
                const decoded = jsonwebtoken_1.default.verify(authHeader.split(' ')[1], auth_middleware_1.JWT_SECRET);
                if (decoded.role !== 'ADMIN') {
                    res.status(403).json({ error: 'Forbidden: Chỉ Admin mới có quyền tạo tài khoản giảng viên/quản trị' });
                    return;
                }
            }
            catch {
                res.status(401).json({ error: 'Unauthorized: Token không hợp lệ hoặc đã hết hạn' });
                return;
            }
        }
        const result = await service.register(code, name, email, password, role, department || 'Khoa CNTT');
        (0, audit_service_1.recordAudit)(result.user.id, 'REGISTER', 'USER', { email, role });
        res.status(201).json(result);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({ error: 'Thiếu email hoặc mật khẩu' });
            return;
        }
        const result = await service.login(email, password);
        (0, audit_service_1.recordAudit)(result.user.id, 'LOGIN', 'USER');
        res.json(result);
    }
    catch (err) {
        res.status(401).json({ error: err.message });
    }
});
router.post('/forgot-password', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const user = repo.findByEmail(email);
    // Luôn trả cùng một thông báo để không tiết lộ email nào có tài khoản.
    if (!user) {
        res.json({ message: 'Nếu email tồn tại, hướng dẫn khôi phục đã được tạo.' });
        return;
    }
    const token = (0, uuid_1.v4)();
    const now = new Date();
    const expires = new Date(now.getTime() + 15 * 60 * 1000);
    const db = repo.db;
    db.prepare('INSERT INTO password_reset_tokens (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(token, user.id, expires.toISOString(), now.toISOString());
    // Demo local trả token để người dùng có thể hoàn tất luồng; production sẽ gửi qua email.
    if (process.env.NODE_ENV === 'production') {
        res.json({ message: 'Nếu email tồn tại, hướng dẫn khôi phục đã được tạo.' });
        return;
    }
    res.json({ message: 'Đã tạo mã khôi phục. Mã có hiệu lực 15 phút.', resetToken: token, expiresAt: expires.toISOString() });
});
router.post('/reset-password', async (req, res) => {
    const { token, newPassword } = req.body || {};
    if (!token || !newPassword || String(newPassword).length < 6) {
        res.status(400).json({ error: 'Mã khôi phục và mật khẩu mới tối thiểu 6 ký tự là bắt buộc' });
        return;
    }
    const db = repo.db;
    const reset = db.prepare('SELECT * FROM password_reset_tokens WHERE token = ? AND used = 0').get(token);
    if (!reset || new Date(reset.expires_at).getTime() < Date.now()) {
        res.status(400).json({ error: 'Mã khôi phục không hợp lệ hoặc đã hết hạn' });
        return;
    }
    const user = repo.findById(reset.user_id);
    if (!user) {
        res.status(400).json({ error: 'Tài khoản không còn tồn tại' });
        return;
    }
    repo.updateProfile(user.id, { code: user.code, name: user.name, email: user.email, role: user.role, department: user.department, passwordHash: await bcryptjs_1.default.hash(newPassword, 10) });
    db.prepare('UPDATE password_reset_tokens SET used = 1 WHERE token = ?').run(token);
    (0, audit_service_1.recordAudit)(user.id, 'RESET_PASSWORD', 'USER');
    res.json({ message: 'Đặt lại mật khẩu thành công' });
});
router.get('/me', auth_middleware_1.authMiddleware, (req, res) => {
    res.json({ user: req.user });
});
router.get('/profile', auth_middleware_1.authMiddleware, (req, res) => {
    const user = repo.findById(req.user.id);
    if (!user) {
        res.status(404).json({ error: 'Không tìm thấy hồ sơ' });
        return;
    }
    res.json({ user: service.sanitize(user) });
});
router.patch('/profile', auth_middleware_1.authMiddleware, (req, res) => {
    try {
        const user = repo.findById(req.user.id);
        if (!user) {
            res.status(404).json({ error: 'Không tìm thấy hồ sơ' });
            return;
        }
        const { name, email, department, avatarUrl } = req.body;
        if (!name || !email || !department) {
            res.status(400).json({ error: 'Họ tên, email và khoa/đơn vị là bắt buộc' });
            return;
        }
        repo.updateProfile(user.id, {
            code: user.code,
            name,
            email,
            role: user.role,
            department,
            avatarUrl: avatarUrl === undefined ? undefined : String(avatarUrl || '').trim(),
        });
        const updated = repo.findById(user.id);
        (0, audit_service_1.recordAudit)(user.id, 'UPDATE_PROFILE', 'USER');
        res.json({ token: service.generateToken(updated), user: service.sanitize(updated) });
    }
    catch (err) {
        res.status(400).json({ error: err.message || 'Không thể cập nhật hồ sơ' });
    }
});
router.patch('/profile/password', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const user = repo.findById(req.user.id);
        const { currentPassword, newPassword } = req.body;
        if (!user || !currentPassword || !newPassword || newPassword.length < 6) {
            res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
            return;
        }
        if (!(await bcryptjs_1.default.compare(currentPassword, user.passwordHash))) {
            res.status(400).json({ error: 'Mật khẩu hiện tại không chính xác' });
            return;
        }
        repo.updateProfile(user.id, { code: user.code, name: user.name, email: user.email, role: user.role, department: user.department, passwordHash: await bcryptjs_1.default.hash(newPassword, 10) });
        (0, audit_service_1.recordAudit)(user.id, 'CHANGE_PASSWORD', 'USER');
        res.json({ message: 'Đổi mật khẩu thành công' });
    }
    catch (err) {
        res.status(400).json({ error: err.message || 'Không thể đổi mật khẩu' });
    }
});
router.get('/users', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('ADMIN', 'LECTURER'), (req, res) => {
    const requestedRole = typeof req.query.role === 'string' ? req.query.role : undefined;
    const effectiveRole = req.user.role === 'LECTURER' ? 'STUDENT' : requestedRole;
    const users = service.listUsers(effectiveRole);
    res.json(users);
});
router.patch('/users/:id', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('ADMIN'), async (req, res) => {
    try {
        const userId = String(req.params.id);
        const { code, name, email, role, department, password } = req.body;
        if (!code || !name || !email || !role || !department) {
            res.status(400).json({ error: 'Thiếu thông tin tài khoản bắt buộc' });
            return;
        }
        if (!['STUDENT', 'LECTURER', 'ADMIN'].includes(role)) {
            res.status(400).json({ error: 'Vai trò không hợp lệ' });
            return;
        }
        const passwordHash = password ? await bcryptjs_1.default.hash(password, 10) : undefined;
        repo.updateProfile(userId, { code, name, email, role, department, passwordHash });
        const updated = repo.findById(userId);
        if (!updated) {
            res.status(404).json({ error: 'Không tìm thấy tài khoản' });
            return;
        }
        res.json({ user: service.sanitize(updated) });
    }
    catch (err) {
        res.status(400).json({ error: err.message || 'Không thể cập nhật tài khoản' });
    }
});
router.delete('/users/:id', auth_middleware_1.authMiddleware, (0, auth_middleware_1.requireRole)('ADMIN'), (req, res) => {
    const userId = String(req.params.id);
    if (userId === req.user.id) {
        res.status(400).json({ error: 'Không thể tự xóa tài khoản Admin đang đăng nhập' });
        return;
    }
    const db = repo.db;
    const existing = repo.findById(userId);
    if (!existing) {
        res.status(404).json({ error: 'Không tìm thấy tài khoản' });
        return;
    }
    db.exec('BEGIN');
    try {
        db.prepare('DELETE FROM enrollments WHERE student_id = ?').run(userId);
        db.prepare('DELETE FROM notifications WHERE user_id = ?').run(userId);
        db.prepare('DELETE FROM grades WHERE student_id = ?').run(userId);
        db.prepare('DELETE FROM submissions WHERE student_id = ?').run(userId);
        db.prepare('DELETE FROM quiz_attempts WHERE student_id = ?').run(userId);
        repo.remove(userId);
        db.exec('COMMIT');
        res.json({ message: 'Đã xóa tài khoản', id: userId });
    }
    catch (err) {
        db.exec('ROLLBACK');
        res.status(400).json({ error: err.message || 'Không thể xóa tài khoản' });
    }
});
exports.identityRouter = router;
