const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('moveall')
        .setDescription('Déplace tous les membres d\'un vocal A vers B - Premium.')
        .addChannelOption(opt => 
            opt.setName('from')
                .setDescription('Salon de départ')
                .addChannelTypes(ChannelType.GuildVoice)
                .setRequired(true))
        .addChannelOption(opt => 
            opt.setName('to')
                .setDescription('Salon d\'arrivée')
                .addChannelTypes(ChannelType.GuildVoice)
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.MoveMembers),

    async execute(interaction) {
        const fromChannel = interaction.options.getChannel('from');
        const toChannel = interaction.options.getChannel('to');

        if (fromChannel.members.size === 0) {
            return interaction.reply({ content: '❌ Il n\'y a personne dans le salon de départ.', ephemeral: true });
        }

        if (fromChannel.id === toChannel.id) {
            return interaction.reply({ content: '❌ Départ et arrivée sont identiques.', ephemeral: true });
        }

        await interaction.deferReply();
        let count = 0;

        for (const [id, member] of fromChannel.members) {
            try {
                await member.voice.setChannel(toChannel);
                count++;
            } catch (e) {
                console.error(`Impossible de déplacer ${member.user.tag}`);
            }
        }

        await interaction.editReply(`✅ **${count}** membres déplacés vers **${toChannel.name}**.`);
    }
};