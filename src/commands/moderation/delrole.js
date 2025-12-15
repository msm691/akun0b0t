const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('delrole')
        .setDescription('Retire un rôle à un utilisateur (Sécurisé).')
        .addUserOption(opt => opt.setName('user').setDescription('L\'utilisateur').setRequired(true))
        .addRoleOption(opt => opt.setName('role').setDescription('Le rôle à retirer').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    async execute(interaction) {
        const targetUser = interaction.options.getMember('user');
        const role = interaction.options.getRole('role');

        if (!targetUser) return interaction.reply({ content: '❌ Utilisateur introuvable.', flags: MessageFlags.Ephemeral });

        // 1. Vérif Bot vs Rôle
        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({ content: '❌ Je ne peux pas retirer ce rôle (il est supérieur au mien).', flags: MessageFlags.Ephemeral });
        }
        
        // --- SÉCURITÉ HIÉRARCHIE ---
        if (interaction.user.id !== interaction.guild.ownerId) {
            // A. Je ne peux pas retirer un rôle plus haut que le mien
            if (role.position >= interaction.member.roles.highest.position) {
                return interaction.reply({ content: '❌ Vous ne pouvez pas gérer un rôle supérieur au vôtre.', flags: MessageFlags.Ephemeral });
            }
            // B. Je ne peux pas toucher quelqu'un de plus gradé que moi
            if (targetUser.roles.highest.position >= interaction.member.roles.highest.position) {
                return interaction.reply({ content: '❌ Vous ne pouvez pas modifier un membre supérieur ou égal à vous.', flags: MessageFlags.Ephemeral });
            }
        }
        // ---------------------------

        if (!targetUser.roles.cache.has(role.id)) {
            return interaction.reply({ content: 'ℹ️ L\'utilisateur n\'a pas ce rôle.', flags: MessageFlags.Ephemeral });
        }

        try {
            await targetUser.roles.remove(role);
            await interaction.reply(`🗑️ Rôle **${role.name}** retiré de **${targetUser.user.tag}**.`);
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: '❌ Erreur lors du retrait du rôle.', flags: MessageFlags.Ephemeral });
        }
    }
};