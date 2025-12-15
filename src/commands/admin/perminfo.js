const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { DEFAULT_COMMAND_LEVELS, PERM_LEVELS } = require('../../utils/constants');

// Petit utilitaire pour nommer les niveaux proprement
const LEVEL_NAMES = {
    0: '👤 Tout le monde (0)',
    1: '⭐ Trusted (1)',
    2: '🛡️ Modérateur (2)',
    3: '👮 Administrateur (3)',
    4: '👑 Propriétaire Serveur (4)',
    5: '🦅 Bot Owner (5)'
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('perminfo')
        .setDescription('Affiche la liste des commandes par niveau de permission.')
        .addStringOption(opt => 
            opt.setName('filtre')
                .setDescription('Quel niveau souhaitez-vous inspecter ?')
                .setRequired(true)
                .addChoices(
                    { name: 'Tout voir', value: 'all' },
                    { name: 'Trusted (1)', value: '1' },
                    { name: 'Modérateur (2)', value: '2' },
                    { name: 'Administrateur (3)', value: '3' },
                    { name: 'Propriétaire (4)', value: '4' }
                )),

    async execute(interaction) {
        // On récupère la config du serveur (pour les overrides)
        const config = await db.getGuildConfig(interaction.guildId);
        const filter = interaction.options.getString('filtre');

        // Stockage des commandes triées par niveau : { 0: [], 1: [], ... }
        const groups = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };

        // On parcourt toutes les commandes chargées dans le bot
        interaction.client.commands.forEach(cmd => {
            const cmdName = cmd.data.name;

            // 1. Trouver le niveau par défaut
            let level = DEFAULT_COMMAND_LEVELS[cmdName] || 0;

            // 2. Vérifier si le propriétaire a changé le niveau (Override DB)
            if (config.commandLevels && config.commandLevels[cmdName] !== undefined) {
                level = config.commandLevels[cmdName];
            }

            // 3. Ajouter la commande dans le bon groupe
            if (groups[level]) {
                groups[level].push(`\`/${cmdName}\``);
            }
        });

        const embed = new EmbedBuilder()
            .setTitle('🎛️ Audit des Permissions')
            .setColor('#9b59b6') // Violet
            .setFooter({ text: 'Les niveaux personnalisés via /perm sont pris en compte.' });

        // Affichage selon le filtre
        if (filter === 'all') {
            // On affiche tout, niveau par niveau
            Object.keys(groups).sort().forEach(lvl => {
                const cmds = groups[lvl];
                if (cmds.length > 0) {
                    embed.addFields({ 
                        name: LEVEL_NAMES[lvl], 
                        value: cmds.join(', ') 
                    });
                }
            });
        } else {
            // On affiche seulement le niveau demandé
            const lvl = parseInt(filter);
            const cmds = groups[lvl];
            
            if (cmds.length > 0) {
                embed.setDescription(`Voici les commandes qui nécessitent exactement le niveau **${LEVEL_NAMES[lvl]}** :`);
                embed.addFields({ name: 'Commandes', value: cmds.join(', ') });
            } else {
                embed.setDescription(`Aucune commande n'est configurée spécifiquement pour le niveau **${LEVEL_NAMES[lvl]}**.`);
            }
        }

        await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
};