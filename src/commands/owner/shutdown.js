const { SlashCommandBuilder, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('shutdown')
        .setDescription('Éteint le bot (Owner Only).'),

    async execute(interaction) {
        // CORRECTION MULTI-OWNER
        if (!process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id)) {
            return interaction.reply({ content: '⛔ Bot Owner Only.', flags: MessageFlags.Ephemeral });
        }

        await interaction.reply({ content: '🔌 Arrêt du bot en cours...', flags: MessageFlags.Ephemeral });
        console.log(`Shutdown initiated by ${interaction.user.tag}`);
        
        interaction.client.destroy();
        process.exit(0);
    }
};