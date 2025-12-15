const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('antimention')
        .setDescription('Limite le nombre de mentions par message.')
        .addIntegerOption(option => 
            option.setName('seuil')
                .setDescription('Nombre max de mentions (0 pour désactiver)')
                .setMinValue(0)
                .setMaxValue(50)
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const threshold = interaction.options.getInteger('seuil');

        await db.updateGuildConfig(interaction.guildId, 'antimentionLimit', threshold);
        
        if (threshold === 0) {
            await interaction.reply(`📧 **Anti-Mention DÉSACTIVÉ**`);
        } else {
            await interaction.reply(`📧 **Anti-Mention ACTIVÉ** (Seuil: ${threshold})`);
        }
    }
};