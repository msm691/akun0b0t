const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('quarantine')
        .setDescription('Met un utilisateur en quarantaine (Isolement total).')
        .addUserOption(option => 
            option.setName('membre').setDescription('Le membre à isoler').setRequired(true))
        .addStringOption(option => 
            option.setName('raison').setDescription('Raison de la quarantaine'))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

    async execute(interaction) {
        const targetUser = interaction.options.getMember('membre');
        const reason = interaction.options.getString('raison') || 'Aucune raison fournie';

        // 1. Vérifications de base
        if (!targetUser) {
            return interaction.reply({ content: '❌ Membre introuvable.', flags: MessageFlags.Ephemeral });
        }

        // 2. Vérification Hiérarchie (Bot vs Membre)
        // Est-ce que le bot peut modérer cette personne ?
        if (!targetUser.moderatable) {
            return interaction.reply({ 
                content: '❌ **Erreur Hiérarchie** : Je ne peux pas mettre ce membre en quarantaine.\nSon rôle est supérieur ou égal au mien.', 
                flags: MessageFlags.Ephemeral 
            });
        }

        // 3. Vérification Hiérarchie (Exécuteur vs Membre)
        if (interaction.member.id !== interaction.guild.ownerId && 
            interaction.member.roles.highest.position <= targetUser.roles.highest.position) {
            return interaction.reply({ 
                content: '❌ Vous ne pouvez pas sanctionner quelqu\'un de plus gradé que vous.', 
                flags: MessageFlags.Ephemeral 
            });
        }

        await interaction.deferReply();

        try {
            // 4. Gestion du rôle Quarantine
            let qRole = interaction.guild.roles.cache.find(r => r.name.toLowerCase() === 'quarantine');
            
            if (!qRole) {
                try {
                    // Création du rôle s'il n'existe pas
                    qRole = await interaction.guild.roles.create({
                        name: 'Quarantine',
                        color: 0x000001, // Noir presque pur (Hex integer pour éviter le warning)
                        reason: 'Auto-create Quarantine Role',
                        permissions: [] // Aucune permission de base
                    });
                    
                    // On configure les salons pour empêcher ce rôle de voir/parler
                    // (Note: Cela peut prendre du temps sur les gros serveurs)
                    interaction.guild.channels.cache.forEach(async (channel) => {
                        await channel.permissionOverwrites.create(qRole, {
                            ViewChannel: false,
                            SendMessages: false,
                            Connect: false
                        }).catch(() => {}); // On ignore les erreurs sur les channels bizarres
                    });
                } catch (e) {
                    console.error(e);
                    return interaction.editReply('❌ Impossible de créer/configurer le rôle Quarantine (Manque de permissions ?).');
                }
            }

            // 5. Application de la sanction
            // On retire tous les rôles actuels (sauf @everyone et les rôles gérés par des bots)
            const rolesToRemove = targetUser.roles.cache.filter(r => r.name !== '@everyone' && !r.managed);
            
            await targetUser.roles.remove(rolesToRemove, 'Mise en quarantaine');
            await targetUser.roles.add(qRole, reason);

            // 6. Réponse et Log
            await interaction.editReply(`☣️ **${targetUser.user.tag}** a été mis en quarantaine.`);

            // On s'assure que les données envoyées au logger sont des chaînes de caractères (String)
            await logAction(interaction.guild, 'SECURITY', {
                title: 'Mise en Quarantaine',
                description: `**Cible:** ${targetUser.user.tag}\n**Raison:** ${reason}`,
                targetId: targetUser.id,
                executor: interaction.user.tag
            });

        } catch (error) {
            console.error(error);
            // On utilise editReply car on a déjà fait deferReply au début
            await interaction.editReply({ content: `❌ Une erreur technique est survenue : ${error.message}` });
        }
    }
};