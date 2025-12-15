const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('soutien')
        .setDescription('Configure le rôle de soutien (Bio Discord).')
        .addStringOption(o => o.setName('texte').setDescription('Texte à avoir dans la bio (ex: .gg/akuno)').setRequired(true))
        .addRoleOption(o => o.setName('role').setDescription('Rôle à donner').setRequired(true))
        .addStringOption(o => o.setName('etat').setDescription('Activer le système ?').setRequired(true).addChoices({ name: 'ON', value: 'true' }, { name: 'OFF', value: 'false' }))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const text = interaction.options.getString('texte');
        const role = interaction.options.getRole('role');
        const enabled = interaction.options.getString('etat') === 'true';

        // Sécurité Hiérarchie
        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({ content: '❌ Je ne peux pas donner ce rôle (il est supérieur au mien).', flags: MessageFlags.Ephemeral });
        }

        await interaction.deferReply();

        // Sauvegarde
        await db.updateGuildConfig(interaction.guildId, 'supportText', text);
        await db.updateGuildConfig(interaction.guildId, 'supportRole', role.id);
        await db.updateGuildConfig(interaction.guildId, 'supportEnabled', enabled);

        let msg = `✅ **Configuration Soutien Sauvegardée !**\n\n📝 Texte requis : \`${text}\`\n🎁 Rôle : ${role}\nstatut : **${enabled ? 'ACTIVÉ' : 'DÉSACTIVÉ'}**`;

        // Si on active, on propose un scan immédiat
        if (enabled) {
            msg += `\n\n🔄 **Scan en cours...** J'analyse les membres actuels...`;
            
            // Scan asynchrone (pour ne pas bloquer)
            const members = await interaction.guild.members.fetch();
            let count = 0;
            
            for (const [id, member] of members) {
                if (member.user.bot) continue;
                
                // On regarde les activités (Custom Status)
                const status = member.presence?.activities?.find(a => a.type === 4); // 4 = Custom Status
                const bio = status ? status.state : '';

                if (bio && bio.includes(text)) {
                    if (!member.roles.cache.has(role.id)) {
                        await member.roles.add(role).catch(() => {});
                        count++;
                    }
                }
            }
            msg += `\n🎉 **Scan terminé :** ${count} membres ont reçu le rôle !`;
        }

        await interaction.editReply(msg);
    }
};