const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '../../database.sqlite'));

// --- INITIALISATION DES TABLES ---

// 1. Table Utilisateurs (Mise à jour avec team_id)
db.prepare(`
    CREATE TABLE IF NOT EXISTS economy_users (
        user_id TEXT,
        guild_id TEXT,
        cash INTEGER DEFAULT 0,
        bank INTEGER DEFAULT 0,
        last_daily INTEGER DEFAULT 0,
        last_message INTEGER DEFAULT 0,
        team_id TEXT DEFAULT NULL,
        PRIMARY KEY (user_id, guild_id)
    )
`).run();

// MIGRATION DE SÉCURITÉ : Si la table existait déjà sans team_id, on l'ajoute
try {
    db.prepare('ALTER TABLE economy_users ADD COLUMN team_id TEXT DEFAULT NULL').run();
} catch (e) {
    // Si la colonne existe déjà, ça fera une erreur qu'on ignore, c'est normal
}

// 2. Table Configuration
db.prepare(`
    CREATE TABLE IF NOT EXISTS economy_settings (
        guild_id TEXT PRIMARY KEY,
        currency_symbol TEXT DEFAULT '💵',
        start_balance INTEGER DEFAULT 0,
        daily_min INTEGER DEFAULT 100,
        daily_max INTEGER DEFAULT 500,
        daily_cooldown INTEGER DEFAULT 86400000,
        msg_money INTEGER DEFAULT 0,
        msg_cooldown INTEGER DEFAULT 60000,
        voc_money INTEGER DEFAULT 0,
        voc_time INTEGER DEFAULT 60000,
        game_settings TEXT DEFAULT '{}' 
    )
`).run();

// 3. Table Shop
db.prepare(`
    CREATE TABLE IF NOT EXISTS economy_shop (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        guild_id TEXT,
        name TEXT,
        price INTEGER,
        role_id TEXT,
        description TEXT
    )
`).run();

// 4. Table Inventaire
db.prepare(`
    CREATE TABLE IF NOT EXISTS economy_inventory (
        user_id TEXT,
        guild_id TEXT,
        item_name TEXT,
        quantity INTEGER DEFAULT 1,
        PRIMARY KEY (user_id, guild_id, item_name)
    )
`).run();

// 5. NOUVEAU : Table Teams
db.prepare(`
    CREATE TABLE IF NOT EXISTS economy_teams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        guild_id TEXT,
        name TEXT,
        captain_id TEXT,
        balance INTEGER DEFAULT 0,
        created_at INTEGER
    )
`).run();

const defaultSettings = {
    currency_symbol: '💵',
    start_balance: 0,
    daily_min: 100,
    daily_max: 500,
    daily_cooldown: 86400000,
    msg_money: 5,
    msg_cooldown: 60000,
    voc_money: 10,
    voc_time: 60000,
    game_settings: {}
};

module.exports = {
    // --- USER ---
    getUser: (userId, guildId) => {
        let user = db.prepare('SELECT * FROM economy_users WHERE user_id = ? AND guild_id = ?').get(userId, guildId);
        if (!user) {
            const config = module.exports.getSettings(guildId);
            db.prepare('INSERT INTO economy_users (user_id, guild_id, cash, bank) VALUES (?, ?, ?, ?)').run(userId, guildId, config.start_balance, 0);
            return { user_id: userId, guild_id: guildId, cash: config.start_balance, bank: 0, last_daily: 0, team_id: null };
        }
        return user;
    },
    addMoney: (userId, guildId, amount) => {
        module.exports.getUser(userId, guildId);
        db.prepare('UPDATE economy_users SET cash = cash + ? WHERE user_id = ? AND guild_id = ?').run(amount, userId, guildId);
    },
    removeMoney: (userId, guildId, amount) => {
        module.exports.getUser(userId, guildId);
        db.prepare('UPDATE economy_users SET cash = MAX(0, cash - ?) WHERE user_id = ? AND guild_id = ?').run(amount, userId, guildId);
    },
    getLeaderboard: (guildId, limit = 10) => {
        return db.prepare('SELECT * FROM economy_users WHERE guild_id = ? ORDER BY (cash + bank) DESC LIMIT ?').all(guildId, limit);
    },
    setLastDaily: (userId, guildId) => {
        db.prepare('UPDATE economy_users SET last_daily = ? WHERE user_id = ? AND guild_id = ?').run(Date.now(), userId, guildId);
    },
    resetEconomy: (guildId) => {
        const config = module.exports.getSettings(guildId);
        db.prepare('UPDATE economy_users SET cash = ?, bank = 0, last_daily = 0, team_id = NULL WHERE guild_id = ?').run(config.start_balance, guildId);
        db.prepare('DELETE FROM economy_teams WHERE guild_id = ?').run(guildId);
    },

    // --- CONFIG ---
    getSettings: (guildId) => {
        const row = db.prepare('SELECT * FROM economy_settings WHERE guild_id = ?').get(guildId);
        if (row) return { ...defaultSettings, ...row, game_settings: JSON.parse(row.game_settings || '{}') };
        else {
            db.prepare('INSERT INTO economy_settings (guild_id) VALUES (?)').run(guildId);
            return defaultSettings;
        }
    },
    updateSetting: (guildId, key, value) => {
        module.exports.getSettings(guildId);
        db.prepare(`UPDATE economy_settings SET ${key} = ? WHERE guild_id = ?`).run(value, guildId);
    },

    // --- SHOP ---
    createShopItem: (guildId, name, price, roleId, description) => {
        db.prepare('INSERT INTO economy_shop (guild_id, name, price, role_id, description) VALUES (?, ?, ?, ?, ?)').run(guildId, name, price, roleId, description);
    },
    deleteShopItem: (guildId, name) => {
        const res = db.prepare('DELETE FROM economy_shop WHERE guild_id = ? AND name = ?').run(guildId, name);
        return res.changes > 0;
    },
    getShopItems: (guildId) => {
        return db.prepare('SELECT * FROM economy_shop WHERE guild_id = ? ORDER BY price ASC').all(guildId);
    },
    getItem: (guildId, name) => {
        return db.prepare('SELECT * FROM economy_shop WHERE guild_id = ? AND name = ?').get(guildId, name);
    },
    addToInventory: (userId, guildId, itemName) => {
        const row = db.prepare('SELECT quantity FROM economy_inventory WHERE user_id = ? AND guild_id = ? AND item_name = ?').get(userId, guildId, itemName);
        if (row) db.prepare('UPDATE economy_inventory SET quantity = quantity + 1 WHERE user_id = ? AND guild_id = ? AND item_name = ?').run(userId, guildId, itemName);
        else db.prepare('INSERT INTO economy_inventory (user_id, guild_id, item_name, quantity) VALUES (?, ?, ?, 1)').run(userId, guildId, itemName);
    },
    getInventory: (userId, guildId) => {
        return db.prepare('SELECT * FROM economy_inventory WHERE user_id = ? AND guild_id = ?').all(userId, guildId);
    },

    // --- TEAMS (NOUVEAU) ---
    createTeam: (guildId, name, captainId) => {
        const info = db.prepare('INSERT INTO economy_teams (guild_id, name, captain_id, created_at) VALUES (?, ?, ?, ?)').run(guildId, name, captainId, Date.now());
        // Mettre le capitaine dans la team
        module.exports.setUserTeam(captainId, guildId, info.lastInsertRowid);
        return info.lastInsertRowid;
    },
    deleteTeam: (teamId) => {
        // Virer tout le monde de la team
        db.prepare('UPDATE economy_users SET team_id = NULL WHERE team_id = ?').run(teamId);
        // Supprimer la team
        db.prepare('DELETE FROM economy_teams WHERE id = ?').run(teamId);
    },
    getTeam: (teamId) => {
        return db.prepare('SELECT * FROM economy_teams WHERE id = ?').get(teamId);
    },
    getTeamByName: (guildId, name) => {
        return db.prepare('SELECT * FROM economy_teams WHERE guild_id = ? AND name = ?').get(guildId, name);
    },
    setUserTeam: (userId, guildId, teamId) => {
        module.exports.getUser(userId, guildId);
        db.prepare('UPDATE economy_users SET team_id = ? WHERE user_id = ? AND guild_id = ?').run(teamId, userId, guildId);
    },
    getTeamMembers: (teamId) => {
        return db.prepare('SELECT * FROM economy_users WHERE team_id = ?').all(teamId);
    },
    addTeamMoney: (teamId, amount) => {
        db.prepare('UPDATE economy_teams SET balance = balance + ? WHERE id = ?').run(amount, teamId);
    },
    removeTeamMoney: (teamId, amount) => {
        db.prepare('UPDATE economy_teams SET balance = MAX(0, balance - ?) WHERE id = ?').run(amount, teamId);
    },
    getTeamLeaderboard: (guildId, limit = 10) => {
        return db.prepare('SELECT * FROM economy_teams WHERE guild_id = ? ORDER BY balance DESC LIMIT ?').all(guildId, limit);
    }
};