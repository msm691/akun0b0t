const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const levelDb = require('../../utils/levelDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rank')
        .setDescription('Affiche ton niveau et ton XP.')
        .addUserOption(opt => opt.setName('membre').setDescription('Voir le rang d\'un autre membre')),

    async execute(interaction) {
        const target = interaction.options.getUser('membre') || interaction.user;
        const user = levelDb.getUser(target.id, interaction.guildId);

        if (!user) {
            return interaction.reply({ content: `😕 **${target.username}** n'a pas encore d'XP.`, ephemeral: true });
        }

        // Calcul XP pour prochain niveau
        // Formule inverse : XP = (Level / 0.1)^2
        const nextLevel = user.level + 1;
        const xpNeeded = Math.pow(nextLevel / 0.1, 2);
        const rankPos = levelDb.getRank(target.id, interaction.guildId);

        const embed = new EmbedBuilder()
            .setAuthor({ name: target.tag, iconURL: target.displayAvatarURL() })
            .setTitle(`Niveau ${user.level}`)
            .setColor('#3498db')
            .addFields(
                { name: '✨ XP Total', value: `${user.xp}`, inline: true },
                { name: '🎯 Prochain Niveau', value: `${Math.floor(xpNeeded)} XP`, inline: true },
                { name: '🏆 Classement', value: `#${rankPos}`, inline: true }
            )
            .setFooter({ text: 'Parle dans le chat pour gagner de l\'XP !' });

        await interaction.reply({ embeds: [embed] });
    }
};