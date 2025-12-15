const Database = require('better-sqlite3');
const path = require('path');

// Connexion à la même base de données que le reste
const db = new Database(path.join(__dirname, '../../database.sqlite'));

// On crée une table pour la configuration globale du bot
db.prepare(`
    CREATE TABLE IF NOT EXISTS bot_config (
        key TEXT PRIMARY KEY,
        value TEXT
    )
`).run();

module.exports = {
    isMaintenance: () => {
        // On va lire dans la DB
        const row = db.prepare("SELECT value FROM bot_config WHERE key = 'maintenance'").get();
        // Si la ligne existe et vaut 'true', alors on est en maintenance
        return row ? row.value === 'true' : false;
    },

    setMaintenance: (isEnabled) => {
        // On écrit dans la DB (on convertit le booléen en texte)
        db.prepare("INSERT OR REPLACE INTO bot_config (key, value) VALUES ('maintenance', ?)").run(String(isEnabled));
        return isEnabled;
    }
};