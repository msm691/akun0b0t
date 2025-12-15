const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '../../database.sqlite'));

db.prepare(`
    CREATE TABLE IF NOT EXISTS afk_users (
        user_id TEXT,
        guild_id TEXT,
        reason TEXT,
        timestamp INTEGER,
        PRIMARY KEY (user_id, guild_id)
    )
`).run();

module.exports = {
    setAfk: (userId, guildId, reason) => {
        db.prepare('INSERT OR REPLACE INTO afk_users (user_id, guild_id, reason, timestamp) VALUES (?, ?, ?, ?)').run(userId, guildId, reason, Date.now());
    },
    removeAfk: (userId, guildId) => {
        const res = db.prepare('DELETE FROM afk_users WHERE user_id = ? AND guild_id = ?').run(userId, guildId);
        return res.changes > 0;
    },
    getAfk: (userId, guildId) => {
        return db.prepare('SELECT * FROM afk_users WHERE user_id = ? AND guild_id = ?').get(userId, guildId);
    }
};