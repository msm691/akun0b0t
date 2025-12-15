const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const warnSystem = require('../../utils/warnSystem');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clearwarn')
        .setDescription('Supprime un avertissement spécifique.')
        .addUserOption(option => 
            option.setName('membre')
                .setDescription('Le membre concerné')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('id')
                .setDescription('L\'ID de l\'avertissement (voir /warnings)')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('membre');
        const warnId = interaction.options.getString('id');

        const success = warnSystem.removeWarning(interaction.guildId, targetUser.id, warnId);

        if (success) {
            await interaction.reply(`✅ Avertissement \`${warnId}\` retiré de **${targetUser.tag}**.`);
            
            await logAction(interaction.guild, 'MODERATION', {
                title: 'Clear Warn',
                target: targetUser.tag,
                targetId: targetUser.id,
                executor: interaction.user.tag,
                reason: `Suppression warn ${warnId}`
            });
        } else {
            await interaction.reply({ content: '❌ ID d\'avertissement introuvable pour ce membre.', ephemeral: true });
        }
    }
};