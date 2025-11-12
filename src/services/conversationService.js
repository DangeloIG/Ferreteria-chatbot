// src/services/conversationService.js
import { getDbConnection } from "../config/db.js";

export async function getUserContext(userId) {
  const db = await getDbConnection();
  const [rows] = await db.query("SELECT context FROM user_sessions WHERE user_id = ?", [userId]);
  return rows[0]?.context ? JSON.parse(rows[0].context) : {};
}

export async function setUserContext(userId, context) {
  const db = await getDbConnection();
  await db.query(
    `INSERT INTO user_sessions (user_id, context) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE context = ?, updated_at = CURRENT_TIMESTAMP`,
    [userId, JSON.stringify(context), JSON.stringify(context)]
  );
}
