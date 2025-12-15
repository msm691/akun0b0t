const { Events, ChannelType, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const db = require('../utils/db');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        // On ne gère que les boutons ici
        if (!interaction.isButton()) return;
        if (interaction.customId !== 'open_ticket') return;

        const config = await db.getGuildConfig(interaction.guildId);

        // Vérification de la config
        if (!config.ticketCategory || !config.supportRole) {
            return interaction.reply({ content: '❌ Le système de ticket est mal configuré (Catégorie ou Rôle manquant).', flags: MessageFlags.Ephemeral });
        }

        // Vérifier si l'user a déjà un ticket ouvert
        const existingChannel = interaction.guild.channels.cache.find(c => c.name === `ticket-${interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, '')}`);
        if (existingChannel) {
            return interaction.reply({ content: `❌ Vous avez déjà un ticket ouvert : ${existingChannel}`, flags: MessageFlags.Ephemeral });
        }

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        try {
            // Création du salon
            const ticketChannel = await interaction.guild.channels.create({
                name: `ticket-${interaction.user.username}`,
                type: ChannelType.GuildText,
                parent: config.ticketCategory,
                permissionOverwrites: [
                    {
                        id: interaction.guild.id, // @everyone ne voit rien
                        deny: [PermissionFlagsBits.ViewChannel]
                    },
                    {
                        id: interaction.user.id, // L'utilisateur voit son ticket
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
                    },
                    {
                        id: config.supportRole, // Le staff voit le ticket
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
                    },
                    {
                        id: interaction.client.user.id, // Le bot voit le ticket
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
                    }
                ]
            });

            // Message de bienvenue dans le ticket
            const embed = new EmbedBuilder()
                .setTitle(`Ticket de ${interaction.user.username}`)
                .setDescription('Un membre du staff va prendre en charge votre demande.\nPour fermer, faites `/ticket close`.')
                .setColor('#3498db');
            
            await ticketChannel.send({ 
                content: `<@${interaction.user.id}> <@&${config.supportRole}>`, 
                embeds: [embed] 
            });

            await interaction.editReply(`✅ Ticket créé : ${ticketChannel}`);

        } catch (error) {
            console.error(error);
            await interaction.editReply('❌ Impossible de créer le ticket (Vérifiez mes permissions ou la catégorie).');
        }
    }
};