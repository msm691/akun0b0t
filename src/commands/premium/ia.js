const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialisation de l'API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('ia')
        .setDescription('Pose une question à l\'intelligence artificielle (Premium).')
        .addStringOption(option => 
            option.setName('question')
                .setDescription('Ta question ou ton prompt')
                .setRequired(true)),

    async execute(interaction) {
        const prompt = interaction.options.getString('question');

        // On diffère la réponse car l'IA peut prendre du temps
        await interaction.deferReply();

        try {
            // CORRECTION : On utilise le modèle standard actuel "gemini-1.5-flash"
            // Si cela échoue encore, essaie "gemini-1.5-pro"
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Gestion de la limite de longueur Discord (4096 chars pour la description embed)
            if (text.length <= 4000) {
                const embed = new EmbedBuilder()
                    .setTitle('🤖 Réponse IA')
                    .setDescription(`**Q:** ${prompt}\n\n${text}`)
                    .setColor('#8e44ad')
                    .setFooter({ text: 'Powered by Google Gemini 1.5 Flash' });

                await interaction.editReply({ embeds: [embed] });
            } 
            else {
                // Si la réponse est trop longue, on l'envoie en fichier texte
                const buffer = Buffer.from(text, 'utf-8');
                await interaction.editReply({ 
                    content: `🤖 **La réponse est trop longue pour Discord !**\nVoici ta réponse à : "*${prompt}*"`,
                    files: [{ attachment: buffer, name: 'reponse_ia.txt' }] 
                });
            }

        } catch (error) {
            console.error("Erreur IA détaillée:", error);
            
            let errorMsg = 'Une erreur est survenue avec l\'IA.';
            
            // Gestion des erreurs spécifiques
            if (error.message && error.message.includes('SAFETY')) {
                errorMsg = '❌ Je ne peux pas répondre à ça (Contenu bloqué par la sécurité Google).';
            }
            if (error.status === 404) {
                 errorMsg = '❌ Modèle IA introuvable. Assure-toi d\'avoir fait `npm install @google/generative-ai@latest`.';
            }
            if (error.status === 400) {
                 errorMsg = '❌ Erreur de requête (Clé API invalide ou région non supportée).';
            }

            await interaction.editReply({ content: errorMsg });
        }
    }
};