const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Affiche la latence du bot.'),

    async execute(interaction) {
        const sent = await interaction.reply({ content: 'Ping...', fetchReply: true });
        const latency = sent.createdTimestamp - interaction.createdTimestamp;
        
        await interaction.editReply(`🏓 Pong! \nLatence Bot: **${latency}ms**\nAPI Discord: **${Math.round(interaction.client.ws.ping)}ms**`);
    }
};