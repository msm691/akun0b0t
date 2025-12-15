const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setadmin')
        .setDescription('Ajoute un rôle Administrateur.')
        .addRoleOption(option => 
            option.setName('role')
                .setDescription('Le rôle à ajouter')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const role = interaction.options.getRole('role');
        const config = await db.getGuildConfig(interaction.guildId);

        if (!config.adminRoles.includes(role.id)) {
            config.adminRoles.push(role.id);
            await db.updateGuildConfig(interaction.guildId, 'adminRoles', config.adminRoles);
            await interaction.reply(`✅ Rôle ${role} ajouté aux Administrateurs.`);
        } else {
            await interaction.reply({ content: 'Ce rôle est déjà administrateur.', ephemeral: true });
        }
    }
};