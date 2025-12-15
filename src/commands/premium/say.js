const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require('discord.js');

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('say')
        .setDescription('Envoie un message via le bot - Premium.')
        .addStringOption(opt => 
            opt.setName('message')
                .setDescription('Le message à envoyer')
                .setRequired(true))
        .addChannelOption(opt => 
            opt.setName('channel')
                .setDescription('Le salon cible (optionnel)')
                .addChannelTypes(ChannelType.GuildText))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const message = interaction.options.getString('message');
        const channel = interaction.options.getChannel('channel') || interaction.channel;

        try {
            await channel.send(message);
            // CORRECTION ICI : flags au lieu de ephemeral: true
            await interaction.reply({ 
                content: `✅ Message envoyé dans ${channel}.`, 
                flags: MessageFlags.Ephemeral 
            });
        } catch (error) {
            // CORRECTION ICI AUSSI
            await interaction.reply({ 
                content: '❌ Je n\'ai pas la permission de parler dans ce salon.', 
                flags: MessageFlags.Ephemeral 
            });
        }
    }
};