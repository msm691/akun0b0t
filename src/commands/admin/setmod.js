const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setmod')
        .setDescription('Ajoute un rôle Modérateur.')
        .addRoleOption(option => 
            option.setName('role')
                .setDescription('Le rôle à ajouter')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const role = interaction.options.getRole('role');
        const config = await db.getGuildConfig(interaction.guildId);

        if (!config.modRoles.includes(role.id)) {
            config.modRoles.push(role.id);
            await db.updateGuildConfig(interaction.guildId, 'modRoles', config.modRoles);
            await interaction.reply(`✅ Rôle ${role} ajouté aux Modérateurs.`);
        } else {
            await interaction.reply({ content: 'Ce rôle est déjà modérateur.', ephemeral: true });
        }
    }
};