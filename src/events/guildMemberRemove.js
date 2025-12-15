const { EmbedBuilder } = require('discord.js');
const db = require('../utils/db'); // <--- C'était ici l'erreur (../ au lieu de ../../)

module.exports = {
    name: 'guildMemberRemove',
    async execute(member) {
        // On récupère la config
        const config = await db.getGuildConfig(member.guild.id);
        
        // Si un salon de départ est configuré
        if (config.goodbyeChannel) {
            const channel = member.guild.channels.cache.get(config.goodbyeChannel);
            if (channel) {
                const embed = new EmbedBuilder()
                    .setDescription(`**${member.user.tag}** a quitté le serveur.`)
                    .setColor('#ff0000')
                    .setTimestamp();
                
                // Envoi du message sans faire planter le bot si le salon est introuvable/interdit
                channel.send({ embeds: [embed] }).catch(() => {});
            }
        }
    }
};