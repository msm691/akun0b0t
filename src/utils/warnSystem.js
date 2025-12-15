const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '../../database.sqlite'));

// Création de la table des avertissements
db.prepare(`
    CREATE TABLE IF NOT EXISTS warnings (
        id TEXT PRIMARY KEY,
        guild_id TEXT,
        user_id TEXT,
        executor_id TEXT,
        reason TEXT,
        timestamp INTEGER
    )
`).run();

module.exports = {
    addWarning: (guildId, userId, executorId, reason) => {
        const warnId = Date.now().toString(36) + Math.random().toString(36).substr(2);
        const timestamp = Date.now();

        db.prepare(`
            INSERT INTO warnings (id, guild_id, user_id, executor_id, reason, timestamp)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(warnId, guildId, userId, executorId, reason, timestamp);

        return { id: warnId, executor: executorId, reason, timestamp };
    },

    getWarnings: (guildId, userId) => {
        return db.prepare(`
            SELECT * FROM warnings 
            WHERE guild_id = ? AND user_id = ?
            ORDER BY timestamp DESC
        `).all(guildId, userId);
    },

    removeWarning: (guildId, userId, warnId) => {
        const result = db.prepare(`
            DELETE FROM warnings 
            WHERE id = ? AND guild_id = ?
        `).run(warnId, guildId);

        return result.changes > 0; // Renvoie true si une ligne a été supprimée
    },

    clearAllWarnings: (guildId, userId) => {
        const result = db.prepare(`
            DELETE FROM warnings 
            WHERE guild_id = ? AND user_id = ?
        `).run(guildId, userId);

        return result.changes > 0;
    }
};