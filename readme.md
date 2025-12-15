# 🦅 Akuno Bot

**Akuno** est un bot Discord multifonctionnel de nouvelle génération conçu pour centraliser la gestion, la sécurité et l'animation de votre serveur.

Plus besoin de multiplier les bots : Akuno gère l'économie, la modération, les niveaux, les backups et bien plus encore, le tout avec une stabilité et une rapidité exceptionnelles.

🔗 **Repo GitHub :** [https://github.com/msm691/akun0b0t](https://github.com/msm691/akun0b0t)

---

## ✨ Fonctionnalités Principales

### 🛡️ Sécurité & Backups
* **Système de Backup complet** (`/backup`) : Sauvegardez et restaurez la structure entière de votre serveur (rôles, salons, permissions).
* **Anti-Raid & Protection** : Surveillance active contre le spam et les abus.
* **Logs Avancés** : Tour de contrôle surveillant les messages modifiés/supprimés et les mouvements vocaux.

### 💰 Économie & Casino
* **Système de TEAMS** : Créez un clan, cotisez dans une banque commune et dominez le classement.
* **Casino** : Blackjack, Roulette, Slots, Coinflip.
* **Commerce** : Shop complet avec gestion d'inventaire.

### 📈 Progression & Social
* **Niveaux (XP)** : Système de leveling avec cartes de profil (`/profile`) et rôles récompenses.
* **Soutien Bio** (`/soutien`) : Attribution automatique d'un rôle aux membres affichant votre lien en statut.
* **IA Intégrée** : Chat avec Gemini (Google AI) directement dans Discord.

### 🔨 Administration
* **Tickets** : Système de support complet.
* **Modération** : Ban, Kick, Mute, Timeout sécurisés.
* **Utilitaires** : Statistiques serveur, Embed Builder, Sondages.

---

## 🛠️ Prérequis

Avant de commencer, assurez-vous d'avoir installé :
* [Node.js](https://nodejs.org/) (Version 16.9.0 ou supérieure requise pour Discord.js v14).
* [Git](https://git-scm.com/).

---

## 📥 Installation

Suivez ces étapes pour installer le bot sur votre machine ou votre VPS :

### 1. Cloner le projet
Ouvrez votre terminal et exécutez :
```bash
git clone [https://github.com/msm691/akun0b0t.git](https://github.com/msm691/akun0b0t.git)
cd akun0b0t
```

### 2. Installer les dépendances
Installez toutes les librairies nécessaires automatiquement :
```bash
npm install
```

### 3. Configuration (.env)
Renommez le fichier `.env.example` en `.env` (ou créez-en un nouveau) et remplissez les informations :

```env
TOKEN=VOTRE_TOKEN_DISCORD
CLIENT_ID=ID_DU_BOT
BOT_OWNER_ID=VOTRE_ID_DISCORD_PERSO
GEMINI_API_KEY=VOTRE_CLE_API_GOOGLE_GEMINI
```
> *Note : `BOT_OWNER_ID` est nécessaire pour utiliser les commandes de maintenance (`/eval`, `/restart`, etc.).*

### 4. Déployer les commandes (Slash Commands)
Cette étape est **obligatoire** au premier lancement pour enregistrer les commandes `/` sur Discord :
```bash
node src/deploy-commands.js
```

### 5. Démarrer le bot 🚀
Lancez Akuno :
```bash
node src/index.js
```
*Si vous voyez le message `✅ Akuno est en ligne !`, tout fonctionne.*

---

## 📂 Structure du projet

* `src/commands` : Contient toutes les commandes triées par catégories (admin, economy, moderation...).
* `src/events` : Gère les événements Discord (messageCreate, interactionCreate, logs...).
* `src/utils` : Fonctions utilitaires, base de données (SQLite) et gestionnaires.
* `database.sqlite` : Fichier de base de données (créé automatiquement au lancement).

---

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une "Issue" ou une "Pull Request" si vous souhaitez améliorer le code.

1.  Fork le projet
2.  Créer une branche (`git checkout -b feature/AmazingFeature`)
3.  Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4.  Push la branche (`git push origin feature/AmazingFeature`)
5.  Ouvrir une Pull Request

---

**Développé avec ❤️ pour la communauté Discord.**