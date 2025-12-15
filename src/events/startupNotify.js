const { Events, EmbedBuilder } = require('discord.js');

// ID du salon où envoyer le message de démarrage
const STARTUP_CHANNEL_ID = '1443302952013140055';

module.exports = {
    name: Events.ClientReady,
    once: true, // Important : ne s'exécute qu'une seule fois au lancement
    async execute(client) {
        const channel = client.channels.cache.get(STARTUP_CHANNEL_ID);
        
        if (!channel) {
            return console.error("❌ Erreur Startup : Salon de notification introuvable.");
        }

        // --- NETTOYAGE DU SALON ---
        try {
            // On demande au bot de supprimer les 10 derniers messages du salon.
            // Le 'true' permet d'ignorer les messages trop vieux (plus de 14 jours) pour éviter les erreurs d'API.
            // Si tu as beaucoup de vieux messages, il faudra peut-être le faire manuellement une fois.
            await channel.bulkDelete(10, true);
        } catch (error) {
            console.error("Erreur lors du nettoyage du salon de démarrage (Permissions ?):", error);
        }
        // --------------------------

        // Récupération des infos
        const ping = Math.round(client.ws.ping);
        const timestamp = Math.floor(Date.now() / 1000);

        // Création de l'Embed
        const embed = new EmbedBuilder()
            .setTitle('🚀 Akuno Démarré')
            .setColor('#2ecc71') // Vert (ON)
            .setThumbnail(client.user.displayAvatarURL())
            .addFields(
                { name: '🕒 Heure', value: `<t:${timestamp}:T> (<t:${timestamp}:R>)`, inline: true },
                { name: '📡 Ping', value: `**${ping}ms**`, inline: true },
                { name: '⚙️ Statut', value: '✅ **En Ligne**', inline: true }
            )
            .setFooter({ text: `Version ${require('../../package.json').version || '1.0.2'}` })
            .setTimestamp();

        try {
            await channel.send({ embeds: [embed] });
            console.log('📨 Notification de démarrage envoyée (avec nettoyage précédent).');
        } catch (error) {
            console.error("Impossible d'envoyer l'embed de démarrage :", error);
        }
    }
};