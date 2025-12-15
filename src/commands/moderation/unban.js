const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Révoque le bannissement d\'un utilisateur.')
        .addStringOption(option => 
            option.setName('userid')
                .setDescription('L\'ID de l\'utilisateur à débannir')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('raison')
                .setDescription('Raison du débannissement'))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        const userId = interaction.options.getString('userid');
        const reason = interaction.options.getString('raison') || 'Aucune raison fournie';

        try {
            const ban = await interaction.guild.bans.fetch(userId);
            if (!ban) {
                return interaction.reply({ content: '❌ Cet utilisateur n\'est pas banni.', ephemeral: true });
            }

            await interaction.guild.members.unban(userId, reason);
            
            await interaction.reply(`🔓 **${ban.user ? ban.user.tag : userId}** a été débanni.`);
            
            await logAction(interaction.guild, 'MODERATION', {
                title: 'Unban',
                target: ban.user ? ban.user.tag : userId,
                targetId: userId,
                executor: interaction.user.tag,
                reason: reason
            });

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: '❌ Erreur : ID invalide ou utilisateur non trouvé.', ephemeral: true });
        }
    }
};