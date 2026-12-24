import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';

export function recordAudit(userId: string | null, action: string, resource: string, details?: unknown): void {
  const db = DatabaseService.getInstance().db;
  db.prepare(`INSERT INTO audit_logs (id, user_id, action, resource, details, created_at) VALUES (?, ?, ?, ?, ?, ?)`).run(
    uuidv4(), userId, action, resource, details ? JSON.stringify(details) : null, new Date().toISOString()
  );
}
