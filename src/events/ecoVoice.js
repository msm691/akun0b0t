const { Events } = require('discord.js');
const economyDb = require('../utils/economyDb');

// Une mémoire temporaire pour stocker l'heure d'arrivée : Map<UserID, Timestamp>
const voiceSessions = new Map();

module.exports = {
    name: Events.VoiceStateUpdate,
    async execute(oldState, newState) {
        const userId = newState.member.id;
        const guildId = newState.guild.id;
        if (newState.member.user.bot) return;

        const config = economyDb.getSettings(guildId);
        if (config.voc_money <= 0) return;

        // 1. L'utilisateur REJOINT un salon (ou active son micro/caméra)
        if (!oldState.channelId && newState.channelId) {
            voiceSessions.set(userId, Date.now());
        }

        // 2. L'utilisateur QUITTE un salon
        if (oldState.channelId && !newState.channelId) {
            const joinTime = voiceSessions.get(userId);
            
            // S'il n'avait pas de session (ex: bot a redémarré pendant qu'il était en vocal), on ignore
            if (!joinTime) return;

            const durationMs = Date.now() - joinTime;
            voiceSessions.delete(userId); // On nettoie

            // Calcul du gain
            // Ex: Gain = (Durée / TempsConfiguré) * ArgentConfiguré
            // Si voc_time = 1min (60000ms) et gain = 10$. Si je reste 5 min -> 5 * 10 = 50$.
            
            // On évite les sessions de moins de 10 secondes pour l'anti-spam
            if (durationMs < 10000) return;

            const payoutCycles = Math.floor(durationMs / config.voc_time);
            
            if (payoutCycles > 0) {
                const totalGain = payoutCycles * config.voc_money;
                economyDb.addMoney(userId, guildId, totalGain);
                // Optionnel : Envoyer un MP ou log ? Non, trop de spam.
            }
        }
    }
};