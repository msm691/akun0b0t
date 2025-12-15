const { Events, EmbedBuilder } = require('discord.js');
const db = require('../utils/db');

module.exports = {
    name: Events.VoiceStateUpdate,
    async execute(oldState, newState) {
        const guild = newState.guild;
        const config = await db.getGuildConfig(guild.id);
        if (!config.logChannel) return;

        const channel = guild.channels.cache.get(config.logChannel);
        if (!channel) return;

        let embed;

        // 1. Connexion (Join)
        if (!oldState.channelId && newState.channelId) {
            embed = new EmbedBuilder()
                .setTitle('🔊 Vocal Rejoint')
                .setColor('#2ecc71') // Vert
                .setDescription(`**${newState.member.user.tag}** a rejoint le salon **${newState.channel.name}**.`);
        }
        // 2. Déconnexion (Leave)
        else if (oldState.channelId && !newState.channelId) {
            embed = new EmbedBuilder()
                .setTitle('🔇 Vocal Quitté')
                .setColor('#e74c3c') // Rouge
                .setDescription(`**${oldState.member.user.tag}** a quitté le salon **${oldState.channel.name}**.`);
        }
        // 3. Déplacement (Move)
        else if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
            embed = new EmbedBuilder()
                .setTitle('↔️ Vocal Changé')
                .setColor('#3498db') // Bleu
                .setDescription(`**${newState.member.user.tag}** a bougé de **${oldState.channel.name}** vers **${newState.channel.name}**.`);
        }

        if (embed) {
            embed.setTimestamp();
            channel.send({ embeds: [embed] }).catch(() => {});
        }
    }
};