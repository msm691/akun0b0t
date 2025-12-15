const { Events } = require('discord.js');
const db = require('../utils/db');

// Intervalle de mise à jour : 15 minutes
// 15 * 60 * 1000 = 900000 ms
const UPDATE_INTERVAL = 900000; 

module.exports = {
    name: Events.ClientReady,
    once: true, // On lance la boucle une seule fois au démarrage
    execute(client) {
        console.log('🔄 Système de Stats : Démarré (Cycle de 15min).');

        const updateStats = async () => {
            // On parcourt tous les serveurs où le bot est présent
            client.guilds.cache.forEach(async (guild) => {
                const config = await db.getGuildConfig(guild.id);

                // Si les stats ne sont pas configurées, on passe
                if (!config.statsCategory) return;

                // 1. Mise à jour Membres
                if (config.statsMemberChannel) {
                    const channel = guild.channels.cache.get(config.statsMemberChannel);
                    // Si le channel existe (n'a pas été supprimé manuellement)
                    if (channel) {
                        const newName = `👥 Membres: ${guild.memberCount}`;
                        // On ne change le nom que s'il est différent pour économiser des requêtes API
                        if (channel.name !== newName) await channel.setName(newName).catch(() => {});
                    }
                }

                // 2. Mise à jour Vocal
                if (config.statsVoiceChannel) {
                    const channel = guild.channels.cache.get(config.statsVoiceChannel);
                    if (channel) {
                        // Compte précis des gens en vocal
                        const voiceCount = guild.members.cache.filter(m => m.voice.channel).size;
                        const newName = `🔊 Vocal: ${voiceCount}`;
                        if (channel.name !== newName) await channel.setName(newName).catch(() => {});
                    }
                }

                // 3. Mise à jour Boosts
                if (config.statsBoostChannel) {
                    const channel = guild.channels.cache.get(config.statsBoostChannel);
                    if (channel) {
                        const newName = `🚀 Boosts: ${guild.premiumSubscriptionCount || 0}`;
                        if (channel.name !== newName) await channel.setName(newName).catch(() => {});
                    }
                }
            });
        };

        // Lancer une première fois immédiatement au démarrage
        updateStats();

        // Puis répéter toutes les 15 minutes
        setInterval(updateStats, UPDATE_INTERVAL);
    }
};