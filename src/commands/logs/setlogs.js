const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setlogs')
        .setDescription('Définit le salon de logs.')
        .addChannelOption(option => 
            option.setName('channel')
                .setDescription('Le salon pour les logs')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel');
        
        await db.updateGuildConfig(interaction.guildId, 'logChannel', channel.id);
        
        await interaction.reply(`✅ Les logs seront envoyés dans ${channel}.`);
    }
};