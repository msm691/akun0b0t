const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('slowmode')
        .setDescription('Définit le mode lent du salon.')
        .addIntegerOption(option => 
            option.setName('duree')
                .setDescription('Durée en secondes (0 pour désactiver)')
                .setMinValue(0)
                .setMaxValue(21600)
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const seconds = interaction.options.getInteger('duree');
        
        try {
            await interaction.channel.setRateLimitPerUser(seconds);
            
            const msg = seconds === 0 
                ? '🐇 Slowmode désactivé.' 
                : `🐢 Slowmode activé : **${seconds}s**.`;
            
            await interaction.reply(msg);

            if (seconds > 0) {
                await logAction(interaction.guild, 'SECURITY', {
                    title: 'Slowmode Changé',
                    description: `Salon: ${interaction.channel}\nDurée: ${seconds}s`,
                    executor: interaction.user.tag
                });
            }

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur lors de la modification du slowmode.', ephemeral: true });
        }
    }
};