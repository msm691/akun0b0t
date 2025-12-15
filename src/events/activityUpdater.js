const { Events, ActivityType } = require('discord.js');

// 15 minutes en millisecondes
const INTERVAL = 900000;

module.exports = {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        console.log('🔄 Mise à jour automatique du statut (Membres) : Activée.');

        const updateActivity = () => {
            // On calcule le total des membres de tous les serveurs
            // .reduce() permet d'additionner le memberCount de chaque serveur
            const totalMembers = client.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0);

            client.user.setActivity(`Sécurise ${totalMembers} membres | akunobot.com`, {
                type: ActivityType.Custom
            });
        };

        // 1. Mise à jour immédiate
        updateActivity();

        // 2. Répétition toutes les 15 minutes
        setInterval(updateActivity, INTERVAL);
    }
};