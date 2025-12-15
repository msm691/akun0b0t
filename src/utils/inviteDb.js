const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '../../database.sqlite'));

// Table pour stocker les compteurs
db.prepare(`
    CREATE TABLE IF NOT EXISTS invite_tracker (
        guild_id TEXT,
        user_id TEXT,
        invites INTEGER DEFAULT 0,
        PRIMARY KEY (guild_id, user_id)
    )
`).run();

module.exports = {
    // Ajouter une invitation (+1)
    addInvite: (guildId, userId) => {
        const row = db.prepare('SELECT invites FROM invite_tracker WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
        const current = row ? row.invites : 0;
        
        db.prepare(`
            INSERT OR REPLACE INTO invite_tracker (guild_id, user_id, invites)
            VALUES (?, ?, ?)
        `).run(guildId, userId, current + 1);
    },

    // Récupérer le nombre d'invitations
    getInvites: (guildId, userId) => {
        const row = db.prepare('SELECT invites FROM invite_tracker WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
        return row ? row.invites : 0;
    },

    // Clear les invitations d'un utilisateur
    clearInvites: (guildId, userId) => {
        db.prepare('DELETE FROM invite_tracker WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
    }
};