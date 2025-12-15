const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const levelDb = require('../../utils/levelDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leaderboard')
        .setDescription('Affiche le top 10 des membres les plus actifs.'),

    async execute(interaction) {
        const top10 = levelDb.getLeaderboard(interaction.guildId);

        if (top10.length === 0) {
            return interaction.reply({ content: 'Le classement est vide.', ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle(`🏆 Classement - ${interaction.guild.name}`)
            .setColor('#FFD700')
            .setThumbnail(interaction.guild.iconURL());

        let description = '';
        top10.forEach((user, index) => {
            let medal = '▫️';
            if (index === 0) medal = '🥇';
            if (index === 1) medal = '🥈';
            if (index === 2) medal = '🥉';

            description += `${medal} **#${index + 1}** <@${user.user_id}>\n   Lvl **${user.level}** • (*${user.xp} XP*)\n`;
        });

        embed.setDescription(description);
        await interaction.reply({ embeds: [embed] });
    }
};