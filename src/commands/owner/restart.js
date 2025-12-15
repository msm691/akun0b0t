const { SlashCommandBuilder, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('restart')
        .setDescription('Redémarre le processus (Owner Only).'),

    async execute(interaction) {
        // CORRECTION MULTI-OWNER
        if (!process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id)) {
            return interaction.reply({ content: '⛔ Bot Owner Only.', flags: MessageFlags.Ephemeral });
        }

        await interaction.reply({ content: '🔄 Redémarrage en cours...', flags: MessageFlags.Ephemeral });
        process.exit(1); 
    }
};