const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('antijoin')
        .setDescription('Bloque toutes les nouvelles entrées (Lockdown).')
        .addStringOption(option => 
            option.setName('etat')
                .setDescription('ON ou OFF')
                .setRequired(true)
                .addChoices({ name: 'ON', value: 'on' }, { name: 'OFF', value: 'off' }))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const state = interaction.options.getString('etat');
        const isActive = state === 'on';

        await db.updateGuildConfig(interaction.guildId, 'antijoin', isActive);
        
        await interaction.reply(`🚪 **Anti-Join ${isActive ? 'ACTIVÉ' : 'DÉSACTIVÉ'}**\n(Les nouveaux membres seront expulsés).`);
        
        await logAction(interaction.guild, 'SECURITY', {
            title: `Anti-Join ${state.toUpperCase()}`,
            description: `Le serveur est ${isActive ? 'fermé' : 'ouvert'}.`,
            executor: interaction.user.tag
        });
    }
};