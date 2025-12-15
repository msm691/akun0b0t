const { EmbedBuilder, WebhookClient } = require('discord.js');

// Configuration
const ERROR_CHANNEL_ID = '1443367524036116512';
const DEV_ROLE_ID = '1443368075591422094';

module.exports = (client) => {

    // Fonction utilitaire pour envoyer l'erreur sur Discord
    const reportError = async (type, error, origin) => {
        // On cherche le salon. S'il n'est pas en cache (bot pas encore prêt), on ne peut rien faire.
        const channel = client.channels.cache.get(ERROR_CHANNEL_ID);
        if (!channel) return;

        try {
            // On prépare le message d'erreur (on coupe si c'est trop long pour Discord)
            const errString = error.stack || error;
            const cleanError = errString.toString().slice(0, 2000); 

            const embed = new EmbedBuilder()
                .setTitle(`🚨 Erreur Détectée : ${type}`)
                .setColor('#FF0000') // Rouge Sang
                .addFields(
                    { name: '📍 Origine', value: `${origin || 'N/A'}`, inline: true },
                    { name: '🛠️ Type', value: `${error.name || 'N/A'}`, inline: true }
                )
                .setDescription(`\`\`\`js\n${cleanError}\n\`\`\``)
                .setTimestamp()
                .setFooter({ text: 'Akuno Anti-Crash System' });

            await channel.send({
                content: `<@&${DEV_ROLE_ID}>`, // Mention du rôle
                embeds: [embed]
            });
        } catch (e) {
            console.log("Impossible d'envoyer le rapport d'erreur sur Discord :", e);
        }
    };

    // 1. Gestion des erreurs asynchrones (Promesses)
    process.on('unhandledRejection', (reason, promise) => {
        console.log('------------- 🚨 ANTI-CRASH : Unhandled Rejection 🚨 -------------');
        console.log('Raison :', reason);
        // console.log('Promise :', promise); // Souvent trop verbeux
        console.log('------------------------------------------------------------------');
        
        reportError('Unhandled Rejection', reason, 'Promise Rejection');
    });

    // 2. Gestion des erreurs synchrones (Code cassé)
    process.on('uncaughtException', (err, origin) => {
        console.log('------------- 🚨 ANTI-CRASH : Uncaught Exception 🚨 -------------');
        console.log('Erreur :', err);
        console.log('Origine :', origin);
        console.log('-----------------------------------------------------------------');

        reportError('Uncaught Exception', err, origin);
    });

    // 3. Moniteur d'exceptions
    process.on('uncaughtExceptionMonitor', (err, origin) => {
        console.log('------------- 🚨 ANTI-CRASH : Monitor 🚨 -------------');
        console.log('Erreur :', err);
        console.log('------------------------------------------------------');
        // On n'envoie pas de rapport ici pour éviter les doublons avec uncaughtException
    });

    console.log('✅ Système Anti-Crash (Logs Discord) chargé.');
};