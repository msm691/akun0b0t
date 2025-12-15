const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('antiraid')
        .setDescription('Active ou désactive le mode Anti-Raid.')
        .addStringOption(option => 
            option.setName('etat')
                .setDescription('ON ou OFF')
                .setRequired(true)
                .addChoices({ name: 'ON', value: 'on' }, { name: 'OFF', value: 'off' }))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const state = interaction.options.getString('etat');
        const isActive = state === 'on';

        await db.updateGuildConfig(interaction.guildId, 'antiraid', isActive);

        // Exemple d'action : augmenter le niveau de vérification du serveur
        if (isActive) {
            try {
                // Nécessite permission ManageGuild
                await interaction.guild.setVerificationLevel(4); // Highest
            } catch(e) {}
        } else {
            try {
                await interaction.guild.setVerificationLevel(1); // Low
            } catch(e) {}
        }

        await interaction.reply({ 
            content: `🛡️ **Anti-Raid ${isActive ? 'ACTIVÉ' : 'DÉSACTIVÉ'}**`,
            ephemeral: false 
        });

        await logAction(interaction.guild, 'SECURITY', {
            title: `Anti-Raid ${state.toUpperCase()}`,
            description: `Exécuté par ${interaction.user.tag}`,
            executor: interaction.user.tag
        });
    }
};