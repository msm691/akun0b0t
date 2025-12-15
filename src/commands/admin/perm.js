const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { logAction } = require('../../utils/logger');
const { DEFAULT_COMMAND_LEVELS, PERM_LEVELS } = require('../../utils/constants'); // Import nécessaire

module.exports = {
    data: new SlashCommandBuilder()
        .setName('perm')
        .setDescription('Gestion avancée des permissions')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub =>
            sub.setName('command_set')
                .setDescription('Définit le niveau requis pour une commande')
                .addStringOption(opt => opt.setName('nom').setDescription('Nom de la commande').setRequired(true))
                .addIntegerOption(opt => opt.setName('niveau').setDescription('Niveau (0-4)').setRequired(true))) // J'ai changé 0-5 en 0-4 dans la description
        .addSubcommand(sub =>
            sub.setName('role_set')
                .setDescription('Définit le niveau d\'un rôle')
                .addRoleOption(opt => opt.setName('role').setDescription('Le rôle').setRequired(true))
                .addStringOption(opt => opt.setName('type').setDescription('Type').addChoices({ name: 'Modérateur', value: 'mod' }, { name: 'Admin', value: 'admin' }).setRequired(true)))
        .addSubcommand(sub =>
            sub.setName('show')
                .setDescription('Affiche la configuration actuelle')),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const guildId = interaction.guildId;

        if (sub === 'command_set') {
            const cmdName = interaction.options.getString('nom');
            const level = interaction.options.getInteger('niveau');

            // 1. Vérification : Est-ce que la commande existe ?
            if (!DEFAULT_COMMAND_LEVELS[cmdName] && DEFAULT_COMMAND_LEVELS[cmdName] !== 0) {
                 return interaction.reply({ content: '❌ Cette commande n\'existe pas.', flags: MessageFlags.Ephemeral });
            }

            // 2. SÉCURITÉ CRITIQUE : On interdit de toucher aux commandes BOT OWNER (Niveau 5)
            if (DEFAULT_COMMAND_LEVELS[cmdName] === PERM_LEVELS.BOT_OWNER) {
                return interaction.reply({ 
                    content: '⛔ **Sécurité :** Vous ne pouvez pas modifier les permissions des commandes système (Bot Owner).', 
                    flags: MessageFlags.Ephemeral 
                });
            }

            // 3. On interdit de mettre un niveau supérieur à 4 (Guild Owner)
            if (level < 0 || level > 4) {
                return interaction.reply({ content: '❌ Le niveau doit être compris entre 0 et 4.', flags: MessageFlags.Ephemeral });
            }

            await db.setCommandLevel(guildId, cmdName, level);
            await interaction.reply({ content: `✅ Commande **/${cmdName}** nécessite désormais le niveau **${level}**.`, flags: MessageFlags.Ephemeral });
            
            await logAction(interaction.guild, 'CONFIG', {
                description: `Permission commande /${cmdName} changée à ${level}`,
                executor: interaction.user.tag
            });
        }
        
        // ... (Le reste du code pour role_set et show reste identique) ...
        else if (sub === 'role_set') {
            const role = interaction.options.getRole('role');
            const type = interaction.options.getString('type');
            const config = await db.getGuildConfig(guildId);
            
            if (type === 'admin') {
                if (!config.adminRoles.includes(role.id)) {
                    config.adminRoles.push(role.id);
                    await db.updateGuildConfig(guildId, 'adminRoles', config.adminRoles);
                }
            } else {
                if (!config.modRoles.includes(role.id)) {
                    config.modRoles.push(role.id);
                    await db.updateGuildConfig(guildId, 'modRoles', config.modRoles);
                }
            }
            await interaction.reply({ content: `✅ Rôle **${role.name}** ajouté en tant que **${type}**.`, flags: MessageFlags.Ephemeral });
        }
        else if (sub === 'show') {
            const config = await db.getGuildConfig(guildId);
            const cmdLevels = Object.entries(config.commandLevels || {}).map(([k, v]) => `/${k} : ${v}`).join('\n') || "Aucun";
            const admins = config.adminRoles.map(id => `<@&${id}>`).join(', ') || "Aucun";
            const mods = config.modRoles.map(id => `<@&${id}>`).join(', ') || "Aucun";

            await interaction.reply({
                embeds: [{
                    title: 'Configuration Permissions',
                    fields: [
                        { name: 'Rôles Admin', value: admins },
                        { name: 'Rôles Mod', value: mods },
                        { name: 'Commandes Custom', value: cmdLevels }
                    ],
                    color: 0x0099ff
                }],
                flags: MessageFlags.Ephemeral
            });
        }
    }
};