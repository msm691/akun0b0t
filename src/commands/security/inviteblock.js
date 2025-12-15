const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('inviteblock')
        .setDescription('Bloque spécifiquement les invitations Discord.')
        .addStringOption(option => 
            option.setName('etat')
                .setDescription('ON ou OFF')
                .setRequired(true)
                .addChoices({ name: 'ON', value: 'on' }, { name: 'OFF', value: 'off' }))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const state = interaction.options.getString('etat');
        const isActive = state === 'on';

        await db.updateGuildConfig(interaction.guildId, 'inviteblock', isActive);
        await interaction.reply(`📨 **InviteBlock ${isActive ? 'ACTIVÉ' : 'DÉSACTIVÉ'}**`);
    }
};