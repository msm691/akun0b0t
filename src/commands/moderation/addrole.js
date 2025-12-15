const { SlashCommandBuilder, PermissionFlagsBits, ButtonBuilder, ActionRowBuilder, ButtonStyle, ComponentType, MessageFlags } = require('discord.js');

const DANGEROUS_PERMS = [
    PermissionFlagsBits.Administrator,
    PermissionFlagsBits.ManageGuild,
    PermissionFlagsBits.ManageRoles,
    PermissionFlagsBits.ManageChannels,
    PermissionFlagsBits.BanMembers,
    PermissionFlagsBits.KickMembers,
    PermissionFlagsBits.ManageWebhooks
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addrole')
        .setDescription('Ajoute un rôle à un utilisateur (Sécurisé).')
        .addUserOption(opt => opt.setName('user').setDescription('L\'utilisateur').setRequired(true))
        .addRoleOption(opt => opt.setName('role').setDescription('Le rôle à ajouter').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    async execute(interaction) {
        const targetUser = interaction.options.getMember('user');
        const role = interaction.options.getRole('role');

        if (!targetUser) return interaction.reply({ content: '❌ Utilisateur introuvable.', flags: MessageFlags.Ephemeral });

        // 1. Vérif Bot vs Rôle (Est-ce que le bot peut donner ce rôle ?)
        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({ content: '❌ Je ne peux pas donner ce rôle (il est supérieur au mien).', flags: MessageFlags.Ephemeral });
        }

        // --- SÉCURITÉ HIÉRARCHIE (Executor vs Target & Role) ---
        if (interaction.user.id !== interaction.guild.ownerId) {
            // A. Je ne peux pas donner un rôle plus haut que le mien
            if (role.position >= interaction.member.roles.highest.position) {
                return interaction.reply({ content: '❌ Vous ne pouvez pas donner un rôle supérieur ou égal au vôtre.', flags: MessageFlags.Ephemeral });
            }
            // B. Je ne peux pas modifier quelqu'un de plus haut gradé que moi
            if (targetUser.roles.highest.position >= interaction.member.roles.highest.position) {
                return interaction.reply({ content: '❌ Vous ne pouvez pas modifier un membre supérieur ou égal à vous.', flags: MessageFlags.Ephemeral });
            }
        }
        // -------------------------------------------------------

        if (targetUser.roles.cache.has(role.id)) {
            return interaction.reply({ content: 'ℹ️ Cet utilisateur a déjà ce rôle.', flags: MessageFlags.Ephemeral });
        }

        // Détection permissions dangereuses
        const hasDangerousPerms = DANGEROUS_PERMS.some(perm => role.permissions.has(perm));

        const addTheRole = async (i) => {
            try {
                await targetUser.roles.add(role);
                return i.reply({ content: `✅ Rôle **${role.name}** ajouté à **${targetUser.user.tag}**.` });
            } catch (error) {
                console.error(error);
                return i.reply({ content: '❌ Erreur permissions.', flags: MessageFlags.Ephemeral });
            }
        };

        if (!hasDangerousPerms) return addTheRole(interaction);

        // Confirmation bouton
        const confirmButton = new ButtonBuilder()
            .setCustomId('confirm_add_role')
            .setLabel('Confirmer (Danger)')
            .setStyle(ButtonStyle.Danger)
            .setEmoji('⚠️');

        const row = new ActionRowBuilder().addComponents(confirmButton);

        const response = await interaction.reply({
            content: `⚠️ **ATTENTION** : Le rôle **${role.name}** donne des permissions critiques.\nÊtes-vous sûr de vouloir le donner à **${targetUser.user.tag}** ?`,
            components: [row],
            fetchReply: true
        });

        const collector = response.createMessageComponentCollector({
            componentType: ComponentType.Button,
            time: 15000
        });

        collector.on('collect', async i => {
            if (i.user.id !== interaction.user.id) return i.reply({ content: '⛔ Pas touche !', flags: MessageFlags.Ephemeral });
            await i.deferUpdate();
            await targetUser.roles.add(role);
            await interaction.editReply({ content: `✅ Rôle critique **${role.name}** ajouté (Confirmé).`, components: [] });
            collector.stop();
        });
    }
};