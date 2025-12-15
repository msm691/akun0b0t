const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '../../database.sqlite'));

// Création de la table
db.prepare(`
    CREATE TABLE IF NOT EXISTS premium_users (
        user_id TEXT PRIMARY KEY,
        added_at INTEGER
    )
`).run();

module.exports = {
    addPremium: (userId) => {
        try {
            db.prepare('INSERT OR IGNORE INTO premium_users (user_id, added_at) VALUES (?, ?)').run(userId, Date.now());
            return true;
        } catch (e) {
            console.error(e);
            return false;
        }
    },

    removePremium: (userId) => {
        const info = db.prepare('DELETE FROM premium_users WHERE user_id = ?').run(userId);
        return info.changes > 0;
    },

    isPremium: (userId) => {
        const user = db.prepare('SELECT user_id FROM premium_users WHERE user_id = ?').get(userId);
        return !!user; // Retourne true si l'utilisateur existe, sinon false
    },

    getAllPremiums: () => {
        return db.prepare('SELECT * FROM premium_users').all();
    }
};