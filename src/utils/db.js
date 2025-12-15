const Database = require('better-sqlite3');
const path = require('path');

// Connexion BDD
const db = new Database(path.join(__dirname, '../../database.sqlite'));

// Table Configuration
db.prepare(`
    CREATE TABLE IF NOT EXISTS guild_configs (
        guild_id TEXT PRIMARY KEY,
        data TEXT
    )
`).run();

// Valeurs par défaut complètes (incluant Bio, TempVoice, Stats, Tickets...)
const defaultSettings = {
    // --- Rôles ---
    adminRoles: [],
    modRoles: [],
    muteRole: null,
    
    // --- Système Permissions ---
    commandLevels: {},
    userOverrides: {},
    blockedChannels: [],
    
    // --- Logs & Channels ---
    logChannel: null,
    welcomeChannel: null,
    goodbyeChannel: null,
    
    // --- Sécurité ---
    antiraid: false,
    antispam: false,
    antilink: false,
    inviteblock: false,
    antiswear: false,
    antimentionLimit: 0,
    botblock: false,
    antijoin: false,
    whitelistDomains: [],
    
    // --- Auto-Rôle ---
    autoRole: null,
    
    // --- Tickets ---
    ticketCategory: null,
    supportRole: null, // Rôle STAFF pour les tickets
    
    // --- Stats Serveur ---
    statsCategory: null,
    statsMemberChannel: null,
    statsVoiceChannel: null,
    statsBoostChannel: null,
    
    // --- Temp Voice ---
    tempVoiceChannel: null,
    
    // --- Système Soutien (Bio) ---
    // (J'utilise 'support' ici pour correspondre à ton code précédent)
    supportText: null,
    supportRole: null, // ATTENTION : Si tu utilises ça pour la Bio, ça écrasera le rôle Staff Ticket
    supportEnabled: false
};

module.exports = {
    getGuildConfig: async (guildId) => {
        const row = db.prepare('SELECT data FROM guild_configs WHERE guild_id = ?').get(guildId);
        
        if (row) {
            // Fusion pour s'assurer d'avoir toutes les nouvelles clés
            return { ...defaultSettings, ...JSON.parse(row.data) };
        } else {
            const newData = JSON.stringify(defaultSettings);
            db.prepare('INSERT INTO guild_configs (guild_id, data) VALUES (?, ?)').run(guildId, newData);
            return defaultSettings;
        }
    },

    updateGuildConfig: async (guildId, key, value) => {
        const row = db.prepare('SELECT data FROM guild_configs WHERE guild_id = ?').get(guildId);
        let currentData = row ? JSON.parse(row.data) : { ...defaultSettings };

        currentData[key] = value;

        db.prepare('INSERT OR REPLACE INTO guild_configs (guild_id, data) VALUES (?, ?)')
          .run(guildId, JSON.stringify(currentData));
    },

    setCommandLevel: async (guildId, commandName, level) => {
        const row = db.prepare('SELECT data FROM guild_configs WHERE guild_id = ?').get(guildId);
        let currentData = row ? JSON.parse(row.data) : { ...defaultSettings };

        if (!currentData.commandLevels) currentData.commandLevels = {};
        currentData.commandLevels[commandName] = level;

        db.prepare('INSERT OR REPLACE INTO guild_configs (guild_id, data) VALUES (?, ?)')
          .run(guildId, JSON.stringify(currentData));
    }
};