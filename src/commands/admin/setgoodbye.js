const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setgoodbye')
        .setDescription('Définit le salon de départ (au revoir).')
        .addChannelOption(option => 
            option.setName('channel')
                .setDescription('Le salon où envoyer les messages')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel');
        await db.updateGuildConfig(interaction.guildId, 'goodbyeChannel', channel.id);
        await interaction.reply(`✅ Les messages de départ seront envoyés dans ${channel}.`);
    }
};