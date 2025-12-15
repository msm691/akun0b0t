const { 
    SlashCommandBuilder, 
    EmbedBuilder, 
    ActionRowBuilder, 
    StringSelectMenuBuilder, 
    StringSelectMenuOptionBuilder, 
    ButtonBuilder,
    ButtonStyle,
    ComponentType,
    MessageFlags,
    OAuth2Scopes,
    PermissionFlagsBits
} = require('discord.js');
const { computeMemberLevel } = require('../../utils/permissionManager');
const db = require('../../utils/db');

// Configuration des catégories
const CATEGORIES = {
    'security': { label: 'Sécurité', emoji: '🔒', desc: 'Anti-Raid, Anti-Spam, Protections' },
    'owner': { label: 'Bot Owner', emoji: '👑', desc: 'Gestion système et maintenance' },
    'admin': { label: 'Administration', emoji: '🛡️', desc: 'Configuration, Setup, Permissions' },
    'moderation': { label: 'Modération', emoji: '🔨', desc: 'Ban, Kick, Mute, Warn, Timeout' },
    'economy': { label: 'Économie', emoji: '💰', desc: 'Banque, Shop, Casino, Teams' },
    'xp': { label: 'Système d\'XP', emoji: '🧪', desc: 'Niveaux, Classements, Récompenses' },
    'tickets': { label: 'Tickets', emoji: '🎟️', desc: 'Support et gestion des demandes' },
    'invites': { label: 'Invitations', emoji: '📮', desc: 'Tracking et gestion des invites' },
    'utility': { label: 'Utilitaires', emoji: '🛠️', desc: 'Outils pratiques pour tous' },
    'premium': { label: 'Premium', emoji: '💎', desc: 'Fonctionnalités exclusives VIP' },
    'logs': { label: 'Logs', emoji: '📜', desc: 'Journaux d\'audit' },
    'info': { label: 'Informations', emoji: 'ℹ️', desc: 'Infos utilisateur et serveur' }
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Affiche le centre d\'aide et la liste des commandes.'),

    async execute(interaction) {
        const config = await db.getGuildConfig(interaction.guildId);
        const userLevel = await computeMemberLevel(interaction.member, config);
        
        // 1. TRI DES COMMANDES
        const groups = {};
        interaction.client.commands.forEach(cmd => {
            const rawCat = cmd.category || 'default';

            // AUCUN FILTRE : On affiche tout, pour tout le monde.
            if (!groups[rawCat]) groups[rawCat] = [];
            groups[rawCat].push(`\`/${cmd.data.name}\``);
        });

        // 2. CONSTRUCTION DE LA PAGE D'ACCUEIL
        const sortedKeys = Object.keys(groups).sort();
        let description = `Bienvenue sur le centre d'aide d'**Akuno**.\nSélectionnez une catégorie ci-dessous pour voir les commandes.\n\n**Catégories disponibles :**\n`;

        sortedKeys.forEach(key => {
            const info = CATEGORIES[key] || { label: key, emoji: '📂' };
            description += `> ${info.emoji} **${info.label}**\n`;
        });

        const homeEmbed = new EmbedBuilder()
            .setTitle('📚 Aide & Documentation - Akuno')
            .setDescription(description)
            .setColor('#0099ff')
            .setThumbnail(interaction.client.user.displayAvatarURL())
            .setFooter({ text: `Votre niveau de permission : ${userLevel} • Version 1.4.1` });

        // 3. CRÉATION DU MENU DÉROULANT
        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('help_menu')
            .setPlaceholder('📂 Naviguer dans les catégories...');

        // Option Retour Accueil
        selectMenu.addOptions(
            new StringSelectMenuOptionBuilder()
                .setLabel('Accueil')
                .setDescription('Revenir à la liste des catégories')
                .setValue('home')
                .setEmoji('🏠')
        );

        // Options Catégories
        for (const catKey of sortedKeys) {
            const catInfo = CATEGORIES[catKey] || { label: catKey, emoji: '📂', desc: 'Commandes diverses' };
            if (groups[catKey].length > 0) {
                selectMenu.addOptions(
                    new StringSelectMenuOptionBuilder()
                        .setLabel(catInfo.label)
                        .setValue(catKey)
                        .setEmoji(catInfo.emoji)
                        .setDescription(catInfo.desc)
                );
            }
        }

        // 4. CRÉATION DES BOUTONS (LIENS)
        const btnRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('Site Web').setStyle(ButtonStyle.Link).setURL('https://akunobot.com').setEmoji('🌐'),
            new ButtonBuilder().setLabel('Ajouter').setStyle(ButtonStyle.Link).setURL(interaction.client.generateInvite({ scopes: [OAuth2Scopes.Bot], permissions: [PermissionFlagsBits.Administrator] })).setEmoji('➕'),
            new ButtonBuilder().setLabel('Support').setStyle(ButtonStyle.Link).setURL('https://discord.gg/akuno').setEmoji('🆘')
        );

        const menuRow = new ActionRowBuilder().addComponents(selectMenu);

        // 5. ENVOI
        const response = await interaction.reply({
            embeds: [homeEmbed],
            components: [menuRow, btnRow],
            flags: MessageFlags.Ephemeral
        });

        // 6. COLLECTOR
        const collector = response.createMessageComponentCollector({
            componentType: ComponentType.StringSelect,
            time: 600000 // 10 minutes
        });

        collector.on('collect', async i => {
            const selection = i.values[0];

            if (selection === 'home') {
                await i.update({ embeds: [homeEmbed] });
            } else {
                const cmds = groups[selection];
                const catInfo = CATEGORIES[selection] || { label: selection, emoji: '📂' };

                const categoryEmbed = new EmbedBuilder()
                    .setTitle(`${catInfo.emoji} ${catInfo.label}`)
                    .setColor('#0099ff')
                    .setDescription(cmds.join(', '))
                    .setFooter({ text: `${cmds.length} commandes disponibles dans cette catégorie` });

                await i.update({ embeds: [categoryEmbed] });
            }
        });
    }
};