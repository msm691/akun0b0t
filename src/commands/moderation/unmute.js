const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unmute')
        .setDescription('Retire le mute (timeout) d\'un membre.')
        .addUserOption(option => 
            option.setName('membre')
                .setDescription('Le membre à unmute')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('membre');
        const member = interaction.guild.members.cache.get(targetUser.id);

        if (!member) return interaction.reply({ content: 'Membre introuvable.', ephemeral: true });

        if (!member.isCommunicationDisabled()) {
            return interaction.reply({ content: '❌ Ce membre n\'est pas mute.', ephemeral: true });
        }

        try {
            await member.timeout(null);
            await interaction.reply(`🔊 **${targetUser.tag}** n'est plus mute.`);

            await logAction(interaction.guild, 'MODERATION', {
                title: 'Unmute',
                target: targetUser.tag,
                targetId: targetUser.id,
                executor: interaction.user.tag,
                reason: 'Demande manuelle'
            });
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur lors du unmute.', ephemeral: true });
        }
    }
};