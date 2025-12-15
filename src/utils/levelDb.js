const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '../../database.sqlite'));

// 1. Table des utilisateurs (XP)
db.prepare(`
    CREATE TABLE IF NOT EXISTS levels (
        user_id TEXT,
        guild_id TEXT,
        xp INTEGER DEFAULT 0,
        level INTEGER DEFAULT 0,
        last_message INTEGER DEFAULT 0,
        PRIMARY KEY (user_id, guild_id)
    )
`).run();

// 2. Table des récompenses (Rôles)
db.prepare(`
    CREATE TABLE IF NOT EXISTS role_rewards (
        guild_id TEXT,
        level_req INTEGER,
        role_id TEXT,
        PRIMARY KEY (guild_id, level_req)
    )
`).run();

module.exports = {
    // Gestion de l'XP
    getUser: (userId, guildId) => {
        return db.prepare('SELECT * FROM levels WHERE user_id = ? AND guild_id = ?').get(userId, guildId);
    },
    
    addXp: (userId, guildId, amount, newLevel) => {
        const user = db.prepare('SELECT * FROM levels WHERE user_id = ? AND guild_id = ?').get(userId, guildId);
        if (!user) {
            db.prepare('INSERT INTO levels (user_id, guild_id, xp, level, last_message) VALUES (?, ?, ?, ?, ?)').run(userId, guildId, amount, 0, Date.now());
        } else {
            // Si newLevel est fourni (changement de niveau), on update le niveau, sinon on garde l'ancien
            const nextLevel = newLevel !== undefined ? newLevel : user.level;
            db.prepare('UPDATE levels SET xp = xp + ?, level = ?, last_message = ? WHERE user_id = ? AND guild_id = ?').run(amount, nextLevel, Date.now(), userId, guildId);
        }
    },

    getLeaderboard: (guildId, limit = 10) => {
        return db.prepare('SELECT * FROM levels WHERE guild_id = ? ORDER BY xp DESC LIMIT ?').all(guildId, limit);
    },

    getRank: (userId, guildId) => {
        // Astuce SQL pour trouver le rang
        const result = db.prepare('SELECT COUNT(*) as rank FROM levels WHERE guild_id = ? AND xp > (SELECT xp FROM levels WHERE user_id = ? AND guild_id = ?)').get(guildId, userId, guildId);
        return result ? result.rank + 1 : 0;
    },

    // Gestion des Rôles Récompenses
    addReward: (guildId, level, roleId) => {
        db.prepare('INSERT OR REPLACE INTO role_rewards (guild_id, level_req, role_id) VALUES (?, ?, ?)').run(guildId, level, roleId);
    },

    getRewards: (guildId) => {
        return db.prepare('SELECT * FROM role_rewards WHERE guild_id = ? ORDER BY level_req ASC').all(guildId);
    },

    getRewardForLevel: (guildId, level) => {
        return db.prepare('SELECT role_id FROM role_rewards WHERE guild_id = ? AND level_req = ?').get(guildId, level);
    },

    removeReward: (guildId, level) => {
        db.prepare('DELETE FROM role_rewards WHERE guild_id = ? AND level_req = ?').run(guildId, level);
    }
};