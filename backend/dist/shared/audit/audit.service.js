"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordAudit = recordAudit;
const uuid_1 = require("uuid");
const database_service_1 = require("../database/database.service");
function recordAudit(userId, action, resource, details) {
    const db = database_service_1.DatabaseService.getInstance().db;
    db.prepare(`INSERT INTO audit_logs (id, user_id, action, resource, details, created_at) VALUES (?, ?, ?, ?, ?, ?)`).run((0, uuid_1.v4)(), userId, action, resource, details ? JSON.stringify(details) : null, new Date().toISOString());
}
