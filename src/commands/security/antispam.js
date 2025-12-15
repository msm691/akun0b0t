const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('antispam')
        .setDescription('Active ou désactive l\'anti-spam.')
        .addStringOption(option => 
            option.setName('etat')
                .setDescription('ON ou OFF')
                .setRequired(true)
                .addChoices({ name: 'ON', value: 'on' }, { name: 'OFF', value: 'off' }))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const state = interaction.options.getString('etat');
        const isActive = state === 'on';

        await db.updateGuildConfig(interaction.guildId, 'antispam', isActive);

        await interaction.reply(`🛡️ **Anti-Spam ${isActive ? 'ACTIVÉ' : 'DÉSACTIVÉ'}**`);
        
        await logAction(interaction.guild, 'SECURITY', {
            title: `Anti-Spam ${state.toUpperCase()}`,
            executor: interaction.user.tag,
            description: `Modification par ${interaction.user.tag}`
        });
    }
};