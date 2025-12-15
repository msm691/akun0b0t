const { Events } = require('discord.js');
const economyDb = require('../utils/economyDb');

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        if (!message.guild || message.author.bot) return;

        const guildId = message.guild.id;
        const userId = message.author.id;

        // 1. Récupérer la config du serveur
        const config = economyDb.getSettings(guildId);
        
        // Si le gain message est désactivé (0), on arrête
        if (config.msg_money <= 0) return;

        // 2. Récupérer l'utilisateur
        const user = economyDb.getUser(userId, guildId);
        const now = Date.now();

        // 3. Vérifier le Cooldown (msg_cooldown)
        if (now - user.last_message < config.msg_cooldown) {
            return; // Trop tôt
        }

        // 4. Donner l'argent et mettre à jour le timestamp
        economyDb.addMoney(userId, guildId, config.msg_money);
        
        // On met à jour le last_message manuellement en SQL pour aller vite
        // (Note: Idéalement on ajouterait une méthode setLastMessage dans economyDb, mais on peut faire une update directe si tu as accès à db ici, sinon on suppose que addMoney gère juste l'argent).
        // Pour faire propre avec ton architecture actuelle, on va modifier economyDb.js légèrement ou exécuter une commande raw ici.
        // Comme je n'ai pas accès à ton fichier db.js ici, je vais supposer qu'on ajoute une petite méthode rapide dans economyDb ci-dessous.
        
        // *Astuce* : Ajoutons cette méthode à la volée via require
        const Database = require('better-sqlite3');
        const path = require('path');
        const db = new Database(path.join(__dirname, '../../database.sqlite'));
        db.prepare('UPDATE economy_users SET last_message = ? WHERE user_id = ? AND guild_id = ?').run(now, userId, guildId);
    }
};