const { SlashCommandBuilder, AttachmentBuilder, MessageFlags } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('exportconfig')
        .setDescription('Exporte la configuration du serveur (JSON).'),

    async execute(interaction) {
        // CORRECTION MULTI-OWNER : Autorise le Guild Owner OU n'importe quel Bot Owner
        const isBotOwner = process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id);
        const isGuildOwner = interaction.user.id === interaction.guild.ownerId;

        if (!isGuildOwner && !isBotOwner) {
            return interaction.reply({ content: 'Seul le propriétaire peut exporter la config.', flags: MessageFlags.Ephemeral });
        }

        const config = await db.getGuildConfig(interaction.guildId);
        const buffer = Buffer.from(JSON.stringify(config, null, 4));
        const attachment = new AttachmentBuilder(buffer, { name: `config-${interaction.guildId}.json` });

        await interaction.reply({ content: 'Voici la configuration actuelle :', files: [attachment], flags: MessageFlags.Ephemeral });
    }
};