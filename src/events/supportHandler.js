const { Events } = require('discord.js');
const db = require('../utils/db');

module.exports = {
    name: Events.PresenceUpdate,
    async execute(oldPresence, newPresence) {
        if (!newPresence || !newPresence.member) return;
        const member = newPresence.member;
        if (member.user.bot) return;

        const guildId = newPresence.guild.id;
        const config = await db.getGuildConfig(guildId);

        // Si le système est désactivé ou mal configuré
        if (!config.supportEnabled || !config.supportText || !config.supportRole) return;

        // Récupération du "Custom Status" (Type 4)
        // Note: activities est un tableau, on cherche celui qui est custom
        const activity = newPresence.activities.find(a => a.type === 4);
        const statusText = activity ? activity.state : '';

        // Est-ce qu'il a le texte ?
        const hasText = statusText && statusText.includes(config.supportText);
        // Est-ce qu'il a déjà le rôle ?
        const hasRole = member.roles.cache.has(config.supportRole);

        try {
            if (hasText && !hasRole) {
                // Il a mis le texte -> On donne le rôle
                await member.roles.add(config.supportRole);
                // Optionnel : Envoyer un MP de remerciement ?
            } 
            else if (!hasText && hasRole) {
                // Il a retiré le texte -> On retire le rôle
                await member.roles.remove(config.supportRole);
            }
        } catch (error) {
            // Souvent erreur de permission si le rôle est trop haut
            // console.error("Erreur Soutien Auto :", error); 
        }
    }
};