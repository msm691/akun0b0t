const { SlashCommandBuilder, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('crashtest')
        .setDescription('Simule une erreur fatale (Owner Only).'),

    async execute(interaction) {
        // CORRECTION MULTI-OWNER
        if (!process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id)) {
            return interaction.reply({ content: '⛔ Tu n\'as pas le droit de casser le bot !', flags: MessageFlags.Ephemeral });
        }

        await interaction.reply('💥 **BOOM !** Erreur générée dans 2 secondes...');
        setTimeout(() => {
            throw new Error("TEST Anti-Crash FluxBot !");
        }, 2000);
    }
};