const { Events, Collection } = require('discord.js');
const inviteDb = require('../utils/inviteDb');

// On stocke le cache des invitations ici (Map<GuildID, Collection<InviteCode, InviteUses>>)
const invitesCache = new Map();

module.exports = {
    name: Events.ClientReady, // On se déclenche au démarrage
    once: false,
    async execute(client) {
        
        // 1. Fonction pour charger le cache d'un serveur
        const cacheGuildInvites = async (guild) => {
            try {
                const invites = await guild.invites.fetch();
                const codeUses = new Collection();
                invites.forEach(inv => codeUses.set(inv.code, inv.uses));
                invitesCache.set(guild.id, codeUses);
            } catch (e) {
                console.log(`Pas de permission d'invitation sur : ${guild.name}`);
            }
        };

        // 2. Charger le cache pour tous les serveurs au démarrage
        client.guilds.cache.forEach(guild => cacheGuildInvites(guild));

        // 3. Écouter quand quelqu'un crée une invitation (pour mettre à jour le cache)
        client.on(Events.InviteCreate, async (invite) => {
            const uses = invitesCache.get(invite.guild.id) || new Collection();
            uses.set(invite.code, invite.uses);
            invitesCache.set(invite.guild.id, uses);
        });

        // 4. Écouter quand quelqu'un supprime une invitation
        client.on(Events.InviteDelete, async (invite) => {
            const uses = invitesCache.get(invite.guild.id);
            if (uses) {
                uses.delete(invite.code);
            }
        });

        // 5. LA DÉTECTION : Quand quelqu'un rejoint
        client.on(Events.GuildMemberAdd, async (member) => {
            const guild = member.guild;
            const cachedInvites = invitesCache.get(guild.id);
            
            // Si pas de cache, on essaie de charger et on abandonne pour cette fois
            if (!cachedInvites) return cacheGuildInvites(guild);

            try {
                // On récupère les nouvelles invitations
                const newInvites = await guild.invites.fetch();
                
                // On cherche celle qui a bougé
                const usedInvite = newInvites.find(inv => {
                    const oldUses = cachedInvites.get(inv.code) || 0;
                    return inv.uses > oldUses;
                });

                // Mise à jour du cache
                const codeUses = new Collection();
                newInvites.forEach(inv => codeUses.set(inv.code, inv.uses));
                invitesCache.set(guild.id, codeUses);

                // Si on a trouvé l'inviteur
                if (usedInvite && usedInvite.inviter) {
                    const inviterId = usedInvite.inviter.id;
                    
                    // On ne compte pas si c'est le bot lui-même ou l'utilisateur lui-même (triche)
                    if (inviterId === client.user.id || inviterId === member.id) return;

                    // Ajout en DB
                    inviteDb.addInvite(guild.id, inviterId);
                    
                    console.log(`📥 ${member.user.tag} invité par ${usedInvite.inviter.tag}`);
                }
            } catch (err) {
                console.error("Erreur Invite Tracker:", err);
            }
        });
    }
};  