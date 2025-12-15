const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('support')
        .setDescription('Lien vers le support du bot.'),

    async execute(interaction) {
        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setLabel('Serveur Support')
                    .setStyle(ButtonStyle.Link)
                    .setURL('https://discord.gg/JEFZChuR37'),
                new ButtonBuilder()
                    .setLabel('Documentation')
                    .setStyle(ButtonStyle.Link)
                    .setURL('https://github.com/msm691')
            );

        await interaction.reply({ content: 'Besoin d\'aide ?', components: [row] });
    }
};