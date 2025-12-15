const { Events, MessageFlags } = require('discord.js');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isButton()) return;
        if (!interaction.customId.startsWith('rolebtn_')) return;

        // On récupère l'ID du rôle depuis le bouton
        const roleId = interaction.customId.split('_')[1];
        const role = interaction.guild.roles.cache.get(roleId);
        const member = interaction.member;

        if (!role) {
            return interaction.reply({ content: '❌ Ce rôle n\'existe plus.', flags: MessageFlags.Ephemeral });
        }

        // Si le bot n'a plus le droit
        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({ content: '❌ Je ne peux plus gérer ce rôle (problème hiérarchie).', flags: MessageFlags.Ephemeral });
        }

        try {
            if (member.roles.cache.has(roleId)) {
                await member.roles.remove(roleId);
                await interaction.reply({ content: `❌ Rôle **${role.name}** retiré.`, flags: MessageFlags.Ephemeral });
            } else {
                await member.roles.add(roleId);
                await interaction.reply({ content: `✅ Rôle **${role.name}** ajouté !`, flags: MessageFlags.Ephemeral });
            }
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: '❌ Erreur lors de la modification du rôle.', flags: MessageFlags.Ephemeral });
        }
    }
};