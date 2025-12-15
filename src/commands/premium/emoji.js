const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('emoji')
        .setDescription('Ajoute un émoji au serveur (via un Émoji d\'un autre serveur ou une URL).')
        .addStringOption(opt => 
            opt.setName('source') // J'utilise 'source' car ça peut être une URL ou un Emoji
                .setDescription('L\'émoji à copier OU l\'URL de l\'image')
                .setRequired(true))
        .addStringOption(opt => 
            opt.setName('nom')
                .setDescription('Le nom à donner au nouvel émoji')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageEmojisAndStickers),

    async execute(interaction) {
        // On récupère l'option (avec sécurité si le déploiement n'est pas fait)
        const rawSource = interaction.options.getString('source');
        const name = interaction.options.getString('nom');

        if (!rawSource) {
            return interaction.reply({ 
                content: '⚠️ **Erreur de version** : Option introuvable. Veuillez redémarrer le bot pour mettre à jour les commandes.', 
                flags: MessageFlags.Ephemeral 
            });
        }

        const source = rawSource.trim();
        await interaction.deferReply();

        let finalUrl = null;

        // --- 1. DÉTECTION EMOJI DISCORD ---
        // Regex pour repérer le format <a:nom:ID> ou <:nom:ID>
        const emojiRegex = /<(a?):.+:(\d+)>/;
        const match = source.match(emojiRegex);

        if (match) {
            // C'est un émoji ! On extrait les infos.
            const isAnimated = match[1] === 'a'; // Le 'a' signifie animé
            const emojiId = match[2];            // L'ID est le deuxième groupe capturé
            
            // On construit l'URL officielle de l'image chez Discord
            finalUrl = `https://cdn.discordapp.com/emojis/${emojiId}.${isAnimated ? 'gif' : 'png'}`;
        } 
        // --- 2. DÉTECTION URL CLASSIQUE ---
        else if (source.startsWith('http')) {
            // C'est déjà un lien internet
            finalUrl = source;
        }
        // --- 3. FORMAT INCONNU ---
        else {
            return interaction.editReply('❌ **Format invalide.** Merci de mettre soit un émoji (ex: <:test:123...>) soit un lien internet (https://...).');
        }

        // --- CRÉATION ---
        try {
            const emoji = await interaction.guild.emojis.create({ attachment: finalUrl, name: name });
            await interaction.editReply(`✅ Émoji ajouté avec succès : <:${emoji.name}:${emoji.id}>`);
        } catch (error) {
            console.error(error);
            // Gestion des erreurs spécifiques pour aider l'utilisateur
            if (error.code === 50013) return interaction.editReply('❌ Je n\'ai pas la permission de gérer les émojis.');
            if (error.code === 30008) return interaction.editReply('❌ Le serveur a atteint sa limite maximale d\'émojis.');
            if (error.code === 50035) return interaction.editReply('❌ L\'image est invalide ou trop lourde (Max 256kb).');
            
            await interaction.editReply('❌ Une erreur est survenue lors de l\'ajout.');
        }
    }
};