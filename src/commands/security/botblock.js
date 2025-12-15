const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('botblock')
        .setDescription('Empêche les bots de rejoindre le serveur.')
        .addStringOption(option => 
            option.setName('etat')
                .setDescription('ON ou OFF')
                .setRequired(true)
                .addChoices({ name: 'ON', value: 'on' }, { name: 'OFF', value: 'off' }))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const state = interaction.options.getString('etat');
        const isActive = state === 'on';

        await db.updateGuildConfig(interaction.guildId, 'botblock', isActive);
        
        await interaction.reply(`🤖 **Anti-Bot ${isActive ? 'ACTIVÉ' : 'DÉSACTIVÉ'}**\n(Les bots entrants seront automatiquement expulsés).`);
        
        await logAction(interaction.guild, 'SECURITY', {
            title: `BotBlock ${state.toUpperCase()}`,
            description: `Modification par ${interaction.user.tag}`,
            executor: interaction.user.tag
        });
    }
};