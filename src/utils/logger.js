const { EmbedBuilder } = require('discord.js');
const db = require('./db');

async function logAction(guild, type, data) {
    if (!guild) return; // Sécurité si guild est null

    const config = await db.getGuildConfig(guild.id);
    if (!config.logChannel) return;

    const channel = guild.channels.cache.get(config.logChannel);
    if (!channel) return;

    // Sécurisation des données pour éviter les "undefined"
    const safeTitle = data.title || 'Log Inconnu';
    const safeDescription = data.description || 'Aucune description fournie.';
    const safeTargetId = data.targetId || 'N/A';
    const safeFooter = `ID: ${safeTargetId}`;

    const embed = new EmbedBuilder()
        .setTimestamp()
        .setFooter({ text: safeFooter });

    switch (type) {
        case 'MODERATION':
            embed.setColor('#ff0000')
                .setTitle(safeTitle)
                .addFields(
                    { name: 'Cible', value: `${data.target || 'N/A'}`, inline: true },
                    { name: 'Modérateur', value: `${data.executor || 'Auto'}`, inline: true },
                    { name: 'Raison', value: data.reason || 'Aucune', inline: false }
                );
            if (data.extra) embed.addFields({ name: 'Détails', value: String(data.extra) });
            break;
        
        case 'SECURITY':
            embed.setColor('#ffa500')
                .setTitle(safeTitle)
                .setDescription(safeDescription); // Utilise la description sécurisée
            break;

        case 'CONFIG':
            embed.setColor('#0000ff')
                .setTitle('Changement Configuration')
                .setDescription(safeDescription)
                .addFields({ name: 'Auteur', value: `${data.executor || 'Inconnu'}` });
            break;
            
        default:
            embed.setColor('#99aab5')
                .setTitle(safeTitle)
                .setDescription(safeDescription);
    }

    try {
        await channel.send({ embeds: [embed] });
    } catch (e) {
        console.error('Impossible d\'envoyer le log :', e.message);
    }
}

module.exports = { logAction };