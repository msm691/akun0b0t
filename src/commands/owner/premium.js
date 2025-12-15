const { SlashCommandBuilder, MessageFlags, EmbedBuilder } = require('discord.js');
const premiumSystem = require('../../utils/premium');

// TA CONFIGURATION DU SERVEUR SUPPORT
const SUPPORT_GUILD_ID = '1443302950649987254';
const PREMIUM_ROLE_ID = '1443302951014760652';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('premium')
        .setDescription('Gérer le système Premium (Bot Owner uniquement).')
        .addSubcommand(sub => 
            sub.setName('add').setDescription('Donner le premium').addUserOption(opt => opt.setName('user').setDescription('L\'utilisateur').setRequired(true)))
        .addSubcommand(sub => 
            sub.setName('remove').setDescription('Retirer le premium').addUserOption(opt => opt.setName('user').setDescription('L\'utilisateur').setRequired(true)))
        .addSubcommand(sub => 
            sub.setName('check').setDescription('Vérifier le statut').addUserOption(opt => opt.setName('user').setDescription('L\'utilisateur').setRequired(true)))
        .addSubcommand(sub => 
            sub.setName('list').setDescription('Voir la liste des VIPs')),

    async execute(interaction) {
        // Sécurité (Pas besoin de defer ici car c'est instantané)
        if (!process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id)) {
            return interaction.reply({ 
                content: '⛔ Commande réservée au créateur du bot.', 
                flags: MessageFlags.Ephemeral 
            });
        }

        // CORRECTION ICI : On dit à Discord de patienter tout de suite
        // On met en Ephemeral pour que la réponse ne soit visible que par toi
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        const sub = interaction.options.getSubcommand();
        const target = interaction.options.getUser('user');

        // --- LIST ---
        if (sub === 'list') {
            const list = premiumSystem.getAllPremiums();
            const count = list.length;
            const content = list.map(u => `<@${u.user_id}>`).join(', ') || "Aucun utilisateur premium.";
            // On utilise editReply car on a déjà fait deferReply
            return interaction.editReply({ content: `💎 **Utilisateurs Premium (${count})** :\n${content}` });
        }

        // --- ADD ---
        if (sub === 'add') {
            const success = premiumSystem.addPremium(target.id);
            if (success) {
                let msg = `💎 **${target.tag}** est maintenant Premium !`;

                // 1. Ajout du rôle sur le serveur support
                try {
                    const supportGuild = interaction.client.guilds.cache.get(SUPPORT_GUILD_ID);
                    if (supportGuild) {
                        const member = await supportGuild.members.fetch(target.id).catch(() => null);
                        if (member) {
                            await member.roles.add(PREMIUM_ROLE_ID);
                            msg += `\n✅ Rôle ajouté sur le serveur support.`;
                        } else msg += `\n⚠️ Utilisateur introuvable sur le support (pas de rôle).`;
                    }
                } catch (e) { msg += `\n❌ Erreur ajout rôle (Check hiérarchie).`; }

                // 2. Envoi du MP
                try {
                    const dmEmbed = new EmbedBuilder()
                        .setTitle('💎 Félicitations !')
                        .setDescription(`Vous avez reçu le statut **Premium** sur **Akuno**.\nProfitez dès maintenant de toutes les fonctionnalités exclusives !`)
                        .setColor('#FFD700')
                        .setTimestamp();
                    
                    await target.send({ embeds: [dmEmbed] });
                    msg += `\n📨 MP envoyé.`;
                } catch (e) {
                    msg += `\n⚠️ Impossible d'envoyer le MP.`;
                }

                return interaction.editReply(msg);
            }
            return interaction.editReply({ content: 'Cet utilisateur est déjà Premium.' });
        }
        
        // --- REMOVE ---
        if (sub === 'remove') {
            const success = premiumSystem.removePremium(target.id);
            if (success) {
                let msg = `🗑️ Le statut Premium de **${target.tag}** a été retiré.`;

                // 1. Retrait du rôle
                try {
                    const supportGuild = interaction.client.guilds.cache.get(SUPPORT_GUILD_ID);
                    if (supportGuild) {
                        const member = await supportGuild.members.fetch(target.id).catch(() => null);
                        if (member) {
                            await member.roles.remove(PREMIUM_ROLE_ID);
                            msg += `\n✅ Rôle retiré sur le serveur support.`;
                        }
                    }
                } catch (e) { msg += `\n❌ Erreur retrait rôle.`; }

                // 2. Envoi du MP
                try {
                    const dmEmbed = new EmbedBuilder()
                        .setTitle('📉 Fin de l\'abonnement')
                        .setDescription(`Votre statut **Premium** sur **Akuno** a expiré ou a été retiré.\nMerci de votre soutien !`)
                        .setColor('#95a5a6')
                        .setTimestamp();

                    await target.send({ embeds: [dmEmbed] });
                    msg += `\n📨 MP envoyé.`;
                } catch (e) {
                    msg += `\n⚠️ Impossible d'envoyer le MP.`;
                }

                return interaction.editReply(msg);
            }
            return interaction.editReply({ content: '❌ Cet utilisateur n\'était pas premium.' });
        }

        // --- CHECK ---
        if (sub === 'check') {
            const isPrem = premiumSystem.isPremium(target.id);
            const status = isPrem ? "✅ OUI, il est Premium." : "❌ NON, il n'est pas Premium.";
            return interaction.editReply({ content: `Statut de **${target.tag}** : ${status}` });
        }
    }
};