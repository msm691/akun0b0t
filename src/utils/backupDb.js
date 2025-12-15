const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '../../database.sqlite'));

// Table backups
db.prepare(`
    CREATE TABLE IF NOT EXISTS backups (
        backup_id TEXT PRIMARY KEY,
        user_id TEXT,
        guild_name TEXT,
        data TEXT,
        created_at INTEGER
    )
`).run();

module.exports = {
    createBackup: (userId, guildName, data) => {
        const id = Math.random().toString(36).substr(2, 9);
        db.prepare('INSERT INTO backups (backup_id, user_id, guild_name, data, created_at) VALUES (?, ?, ?, ?, ?)')
          .run(id, userId, guildName, JSON.stringify(data), Date.now());
        return id;
    },

    getBackups: (userId) => {
        return db.prepare('SELECT backup_id, guild_name, created_at FROM backups WHERE user_id = ? ORDER BY created_at DESC').all(userId);
    },

    getBackupData: (backupId) => {
        const row = db.prepare('SELECT data FROM backups WHERE backup_id = ?').get(backupId);
        return row ? JSON.parse(row.data) : null;
    },

    deleteBackup: (backupId, userId) => {
        const res = db.prepare('DELETE FROM backups WHERE backup_id = ? AND user_id = ?').run(backupId, userId);
        return res.changes > 0;
    }
};