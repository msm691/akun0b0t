const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const maintenance = require('../../utils/maintenance');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('maintenance')
        .setDescription('Active ou désactive le mode maintenance (Owner Only).')
        .addStringOption(opt => 
            opt.setName('etat')
                .setDescription('ON ou OFF')
                .setRequired(true)
                .addChoices({ name: 'ON', value: 'on' }, { name: 'OFF', value: 'off' })),

    async execute(interaction) {
        // Sécurité Multi-Owner
        if (!process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id)) {
            return interaction.reply({ content: '⛔ Commande réservée au créateur du bot.', flags: MessageFlags.Ephemeral });
        }

        const state = interaction.options.getString('etat');
        const isEnabled = state === 'on';

        maintenance.setMaintenance(isEnabled);

        if (isEnabled) {
            await interaction.client.user.setPresence({ status: 'dnd' }); // Met le bot en "Ne pas déranger"
            await interaction.reply('🔴 **MODE MAINTENANCE ACTIVÉ**\nSeuls les Owners peuvent utiliser le bot.');
        } else {
            await interaction.client.user.setPresence({ status: 'online' }); // Remet en ligne
            await interaction.reply('🟢 **MAINTENANCE TERMINÉE**\nLe bot est de nouveau accessible à tous.');
        }
    }
};