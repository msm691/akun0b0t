const { Events } = require('discord.js');
const levelDb = require('../utils/levelDb');

// Cooldown de 60 secondes pour éviter le spam
const COOLDOWN = 60000; 
// XP gagné par message (entre 15 et 25)
const MIN_XP = 15;
const MAX_XP = 25;

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        if (!message.guild || message.author.bot) return;

        const userId = message.author.id;
        const guildId = message.guild.id;

        // 1. Récupérer l'utilisateur
        const user = levelDb.getUser(userId, guildId);
        const now = Date.now();

        // 2. Vérifier le Cooldown
        if (user && (now - user.last_message) < COOLDOWN) {
            return; // Pas d'XP cette fois-ci
        }

        // 3. Calculer l'XP gagné
        const xpGain = Math.floor(Math.random() * (MAX_XP - MIN_XP + 1)) + MIN_XP;
        const currentXp = user ? user.xp : 0;
        const currentLevel = user ? user.level : 0;
        const newTotalXp = currentXp + xpGain;

        // 4. Formule de niveau : Level = 0.1 * racine_carrée(XP)
        // Ex: 100 XP = Lvl 1, 400 XP = Lvl 2, 900 XP = Lvl 3
        const newLevel = Math.floor(0.1 * Math.sqrt(newTotalXp));

        // 5. Sauvegarder
        levelDb.addXp(userId, guildId, xpGain, newLevel);

        // 6. Level Up ?
        if (newLevel > currentLevel) {
            // Notification dans le salon (Tu peux commenter cette ligne si tu veux que ce soit discret)
            message.channel.send(`🎉 Bravo ${message.author}, tu passes au **Niveau ${newLevel}** !`).catch(() => {});

            // 7. Vérification des Rôles Récompenses
            const reward = levelDb.getRewardForLevel(guildId, newLevel);
            if (reward) {
                const role = message.guild.roles.cache.get(reward.role_id);
                if (role) {
                    try {
                        await message.member.roles.add(role);
                        message.channel.send(`🎁 Tu as débloqué le rôle **${role.name}** !`);
                    } catch (e) {
                        console.error("Impossible de donner le rôle récompense (Hiérarchie ?):", e);
                    }
                }
            }
        }
    }
};