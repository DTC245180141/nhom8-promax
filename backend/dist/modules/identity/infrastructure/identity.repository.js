"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdentityRepository = void 0;
const database_service_1 = require("../../../shared/database/database.service");
const user_entity_1 = require("../domain/user.entity");
class IdentityRepository {
    db = database_service_1.DatabaseService.getInstance().db;
    findByEmail(email) {
        const stmt = this.db.prepare('SELECT * FROM users WHERE email = ?');
        const row = stmt.get(email);
        if (!row)
            return null;
        return new user_entity_1.User(row.id, row.code, row.name, row.email, row.password_hash, row.role, row.department, new Date(row.created_at), row.avatar_url || undefined);
    }
    findById(id) {
        const stmt = this.db.prepare('SELECT * FROM users WHERE id = ?');
        const row = stmt.get(id);
        if (!row)
            return null;
        return new user_entity_1.User(row.id, row.code, row.name, row.email, row.password_hash, row.role, row.department, new Date(row.created_at), row.avatar_url || undefined);
    }
    save(user) {
        const stmt = this.db.prepare(`
      INSERT INTO users (id, code, name, email, password_hash, role, department, created_at, avatar_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
        stmt.run(user.id, user.code, user.name, user.email, user.passwordHash, user.role, user.department, user.createdAt.toISOString(), user.avatarUrl || null);
    }
    count() {
        const stmt = this.db.prepare('SELECT COUNT(*) as cnt FROM users');
        return stmt.get().cnt;
    }
    findAll(role) {
        const stmt = role
            ? this.db.prepare('SELECT id, code, name, email, role, department, created_at FROM users WHERE role = ? ORDER BY created_at ASC')
            : this.db.prepare('SELECT id, code, name, email, role, department, created_at FROM users ORDER BY created_at ASC');
        const rows = (role ? stmt.all(role) : stmt.all());
        return rows.map((row) => ({
            id: row.id,
            code: row.code,
            name: row.name,
            email: row.email,
            role: row.role,
            department: row.department,
            createdAt: new Date(row.created_at),
        }));
    }
    updateProfile(id, profile) {
        const hasAvatar = profile.avatarUrl !== undefined;
        const avatarValue = hasAvatar ? (profile.avatarUrl || null) : null;
        if (profile.passwordHash) {
            if (hasAvatar) {
                this.db.prepare(`
          UPDATE users SET code = ?, name = ?, email = ?, role = ?, department = ?, password_hash = ?, avatar_url = ? WHERE id = ?
        `).run(profile.code, profile.name, profile.email, profile.role, profile.department, profile.passwordHash, avatarValue, id);
            }
            else {
                this.db.prepare(`
          UPDATE users SET code = ?, name = ?, email = ?, role = ?, department = ?, password_hash = ? WHERE id = ?
        `).run(profile.code, profile.name, profile.email, profile.role, profile.department, profile.passwordHash, id);
            }
            return;
        }
        if (hasAvatar) {
            this.db.prepare(`
        UPDATE users SET code = ?, name = ?, email = ?, role = ?, department = ?, avatar_url = ? WHERE id = ?
      `).run(profile.code, profile.name, profile.email, profile.role, profile.department, avatarValue, id);
        }
        else {
            this.db.prepare(`
        UPDATE users SET code = ?, name = ?, email = ?, role = ?, department = ? WHERE id = ?
      `).run(profile.code, profile.name, profile.email, profile.role, profile.department, id);
        }
    }
    remove(id) {
        this.db.prepare('DELETE FROM users WHERE id = ?').run(id);
    }
}
exports.IdentityRepository = IdentityRepository;
