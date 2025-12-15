const { SlashCommandBuilder, ActivityType, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('activity')
        .setDescription('Change le statut du bot (Bot Owner uniquement).')
        .addSubcommand(sub => sub.setName('play').setDescription('Joue à').addStringOption(o => o.setName('texte').setDescription('Jeu').setRequired(true)))
        .addSubcommand(sub => sub.setName('watch').setDescription('Regarde').addStringOption(o => o.setName('texte').setDescription('Titre').setRequired(true)))
        .addSubcommand(sub => sub.setName('listen').setDescription('Écoute').addStringOption(o => o.setName('texte').setDescription('Titre').setRequired(true)))
        .addSubcommand(sub => sub.setName('compete').setDescription('Participe à').addStringOption(o => o.setName('texte').setDescription('Nom').setRequired(true)))
        .addSubcommand(sub => sub.setName('stream').setDescription('Stream').addStringOption(o => o.setName('texte').setDescription('Titre').setRequired(true)).addStringOption(o => o.setName('url').setDescription('URL').setRequired(true)))
        .addSubcommand(sub => sub.setName('noactivity').setDescription('Reset')),

    async execute(interaction) {
        // CORRECTION MULTI-OWNER
        if (!process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id)) {
            return interaction.reply({ content: '⛔ Commande réservée au créateur du bot.', flags: MessageFlags.Ephemeral });
        }

        const sub = interaction.options.getSubcommand();
        const text = interaction.options.getString('texte');
        const url = interaction.options.getString('url');

        try {
            switch (sub) {
                case 'play': interaction.client.user.setActivity(text, { type: ActivityType.Playing }); break;
                case 'watch': interaction.client.user.setActivity(text, { type: ActivityType.Watching }); break;
                case 'listen': interaction.client.user.setActivity(text, { type: ActivityType.Listening }); break;
                case 'compete': interaction.client.user.setActivity(text, { type: ActivityType.Competing }); break;
                case 'stream': interaction.client.user.setActivity(text, { type: ActivityType.Streaming, url: url }); break;
                case 'noactivity': interaction.client.user.setActivity(); return interaction.reply({ content: '✅ Statut supprimé.', flags: MessageFlags.Ephemeral });
            }
            await interaction.reply({ content: `✅ Statut changé.`, flags: MessageFlags.Ephemeral });
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur changement statut.', flags: MessageFlags.Ephemeral });
        }
    }
};