const { SlashCommandBuilder, ChannelType, PermissionFlagsBits, MessageFlags } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    premiumOnly: true, // Feature Premium
    data: new SlashCommandBuilder()
        .setName('tempvoice')
        .setDescription('Configure le salon "Créer un vocal" (Premium).')
        .addChannelOption(opt => 
            opt.setName('salon')
                .setDescription('Le salon vocal qui servira de déclencheur')
                .addChannelTypes(ChannelType.GuildVoice)
                .setRequired(true)),

    async execute(interaction) {
        const channel = interaction.options.getChannel('salon');

        // On renomme le salon pour que ce soit clair
        try {
            await channel.setName('➕ Créer Salon');
        } catch(e) {}

        await db.updateGuildConfig(interaction.guildId, 'tempVoiceChannel', channel.id);

        await interaction.reply({ 
            content: `✅ Le salon ${channel} est maintenant configuré.\nQuand quelqu'un le rejoint, un salon privé sera créé pour lui.`,
            flags: MessageFlags.Ephemeral
        });
    }
};