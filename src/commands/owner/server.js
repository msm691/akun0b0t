const { SlashCommandBuilder, EmbedBuilder, ChannelType, PermissionFlagsBits, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('server')
        .setDescription('Gestion des serveurs (Bot Owner uniquement).')
        .addSubcommand(sub => sub.setName('list').setDescription('Liste tous les serveurs'))
        .addSubcommand(sub => sub.setName('invite').setDescription('Invitation serveur').addStringOption(opt => opt.setName('id').setDescription('ID').setRequired(true)))
        .addSubcommand(sub => sub.setName('leave').setDescription('Quitter serveur').addStringOption(opt => opt.setName('id').setDescription('ID').setRequired(true))),

    async execute(interaction) {
        // CORRECTION MULTI-OWNER
        if (!process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id)) {
            return interaction.reply({ content: '⛔ Commande réservée au créateur du bot.', flags: MessageFlags.Ephemeral });
        }

        const sub = interaction.options.getSubcommand();

        if (sub === 'list') {
            const guilds = interaction.client.guilds.cache;
            const embed = new EmbedBuilder().setTitle(`🌍 Liste des Serveurs (${guilds.size})`).setColor('#2F3136');
            const description = guilds.map(g => `• **${g.name}**\n   🆔 \`${g.id}\` | 👥 ${g.memberCount}`).join('\n\n');
            
            if (description.length > 4090) {
                const buffer = Buffer.from(guilds.map(g => `${g.name} (${g.id}) - ${g.memberCount} membres`).join('\n'));
                return interaction.reply({ content: 'Liste trop longue :', files: [{ attachment: buffer, name: 'servers.txt' }], flags: MessageFlags.Ephemeral });
            }
            embed.setDescription(description);
            await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        }

        if (sub === 'invite') {
            const guild = interaction.client.guilds.cache.get(interaction.options.getString('id'));
            if (!guild) return interaction.reply({ content: '❌ ID introuvable.', flags: MessageFlags.Ephemeral });
            const channel = guild.channels.cache.find(c => c.type === ChannelType.GuildText && c.permissionsFor(guild.members.me).has(PermissionFlagsBits.CreateInstantInvite));
            if (!channel) return interaction.reply({ content: '❌ Impossible de créer une invitation.', flags: MessageFlags.Ephemeral });
            const invite = await channel.createInvite({ maxAge: 0, maxUses: 1 });
            await interaction.reply({ content: `🔗 **Invitation pour ${guild.name}** :\n${invite.url}`, flags: MessageFlags.Ephemeral });
        }

        if (sub === 'leave') {
            const guild = interaction.client.guilds.cache.get(interaction.options.getString('id'));
            if (!guild) return interaction.reply({ content: '❌ ID introuvable.', flags: MessageFlags.Ephemeral });
            await guild.leave();
            await interaction.reply({ content: `👋 J'ai quitté le serveur **${guild.name}**.`, flags: MessageFlags.Ephemeral });
        }
    }
};