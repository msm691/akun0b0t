const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Déverrouille le salon courant.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const channel = interaction.channel;

        try {
            await channel.permissionOverwrites.edit(interaction.guild.id, { SendMessages: null });
            await interaction.reply(`🔓 **Ce salon a été déverrouillé.**`);

            await logAction(interaction.guild, 'SECURITY', {
                title: 'Salon Déverrouillé',
                description: `Salon: ${channel}`,
                targetId: channel.id
            });
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur lors du déverrouillage.', ephemeral: true });
        }
    }
};