const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageFlags } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Gère le système de tickets support.')
        .addSubcommand(sub => 
            sub.setName('setup')
                .setDescription('Installe le panneau de ticket')
                .addChannelOption(opt => opt.setName('salon').setDescription('Où envoyer le panneau').addChannelTypes(ChannelType.GuildText).setRequired(true))
                .addChannelOption(opt => opt.setName('categorie').setDescription('Catégorie où créer les tickets').addChannelTypes(ChannelType.GuildCategory).setRequired(true))
                .addRoleOption(opt => opt.setName('role').setDescription('Rôle Support qui verra les tickets').setRequired(true)))
        .addSubcommand(sub => 
            sub.setName('close')
                .setDescription('Ferme le ticket actuel')),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();

        // --- SETUP ---
        if (sub === 'setup') {
            if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return interaction.reply({ content: '⛔ Admin seulement.', flags: MessageFlags.Ephemeral });
            }

            const channel = interaction.options.getChannel('salon');
            const category = interaction.options.getChannel('categorie');
            const role = interaction.options.getRole('role');

            await db.updateGuildConfig(interaction.guildId, 'ticketCategory', category.id);
            await db.updateGuildConfig(interaction.guildId, 'supportRole', role.id);

            const embed = new EmbedBuilder()
                .setTitle('📞 Support via Ticket')
                .setDescription('Besoin d\'aide ? Une question ?\nCliquez sur le bouton ci-dessous pour ouvrir un ticket avec le staff.')
                .setColor('#2ecc71')
                .setThumbnail(interaction.client.user.displayAvatarURL())
                .setFooter({ text: 'Powered by Akuno' });

            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('open_ticket')
                        .setLabel('Ouvrir un Ticket')
                        .setStyle(ButtonStyle.Success)
                        .setEmoji('📩')
                );

            await channel.send({ embeds: [embed], components: [row] });
            await interaction.reply({ content: '✅ Système de ticket installé !', flags: MessageFlags.Ephemeral });
        }

        // --- CLOSE ---
        if (sub === 'close') {
            if (!interaction.channel.name.startsWith('ticket-')) {
                return interaction.reply({ content: '❌ Ce salon n\'est pas un ticket.', flags: MessageFlags.Ephemeral });
            }

            await interaction.reply('🔒 Fermeture du ticket dans 5 secondes...');
            setTimeout(() => {
                interaction.channel.delete().catch(() => {});
            }, 5000);
        }
    }
};