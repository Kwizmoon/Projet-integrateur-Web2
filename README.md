# BLOOB

De **Bao Tran Bach** et **Mohamed Banwan**

Bloob is hungry.

<img width="128" height="128" alt="blueblob_jump" src="https://github.com/user-attachments/assets/3a52d315-3b43-4cae-91c4-88d677efd0f5" />

![He must kill every shape and color..](./reveal.svg)


Bloob est un jeu d'arcade de survie en solo, joué dans le navigateur. Le joueur déplace Bloob à la souris dans une grande arène, tue les ennemis qui le poursuivent et gagne de l'expérience. À chaque niveau, il choisit une amélioration parmi plusieurs. Plus on avance, plus les ennemis sont nombreux et différents, jusqu'à l'arrivée d'un boss. La partie se termine quand les points de vie du joueur tombent à zéro.

Les joueurs ont un compte. Le serveur conserve leur total d'ennemis tués, leur meilleur temps de survie et leur meilleur niveau.

## Fonctionnalités clés
 
| Domaine | Fonctionnalité |
| --- | --- |
| Jeu | Survie en solo dans une grande arène, Bloob suit la souris |
| Jeu | Ennemis variés (cercles, tireurs, chargeurs...) et bosses |
| Jeu | XP, niveaux et choix d'une amélioration |
| Jeu | Potions, effets visuels, musique et sons |
| Interface | HUD (niveau, XP, vie, temps, kills) et menu d'amélioration par-dessus le jeu |
| Interface | Panneau Settings : partie en cours, volume, recommencer, connexion ou déconnexion. Panneau Leaderboard : meilleurs stats de chaque user |
| Interface | Interface paramètres selon le rôle ou l'absence d'un (l'admin applique des améliorations) |
| Interface | Pages de connexion, d'inscription et « introuvable », avec routeur |
| Sécurité | Inscription, connexion, mots de passe hachés, jeton JWT |
| Sécurité | Rôles `player` et `admin`, erreurs 401 et 403, secrets dans `.env` |
| Statistiques | Total d'ennemis tués, meilleur temps, meilleur niveau, mis à jour à la mort |
| Serveur | Le serveur plafonne le temps au temps réel (Début et fin de la partie), valide les champs et vérifie les kills (Calcul pour voir le nombre de kills durant le temps de la partie, ex: 1000 en 1 minute, possible triche?) |


## Installation

Prérequis : Node.js 18.11 ou plus récent.

### Backend (`bloob-server/`)
Créer le fichier .env dans la racine de bloob-server.
```bash
cd bloob-server
npm install
cp .env.example .env   # puis remplir JWT_SECRET
npm run db:init        # crée les tables et les données de départ
npm run dev            # API sur http://localhost:3000
```

Pour générer la valeur de `JWT_SECRET` et le mettre dans le champ JWT_SECRET:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Le fichier `.env` n'est pas dans le dépôt. Un compte administrateur est créé par `seed.sql` : `admin` / `admin123`.

### Frontend (`bloob/`)

```bash
cd bloob
npm install
npm run dev            # http://localhost:5173
```
> http://localhost:5173/play dans un navigateur pour jouer.

## Exigences du projet 

| Exigence |  |
| --- | --- |
| **Spécification** | Le joueur déplace Bloob à la souris dans un monde plus grand que l'écran. Des ennemis le poursuivent et lui font perdre des points de vie au contact. Tuer des ennemis donne de l'expérience (orbes d'XP). À chaque niveau, le jeu s'arrête et le joueur choisit 1 amélioration (vitesse, soin, taille, tir). Un boss apparaît à un niveau donné. La partie se termine quand les points de vie tombent à 0. |
| **Flux** | Une partie passe par les états *menu* (en attente), *playing* (en cours), *upgrade* (pause pour choisir une amélioration) et *gameover* (terminée). Start fait passer à *playing*, assez d'XP à *upgrade*, le choix d'une amélioration retourne à *playing*, 0 point de vie mène à *gameover*, et Espace ou « Restart run » relance une partie. Côté serveur, `POST /api/stats/start` ouvre la partie et `PATCH /api/stats/me` la termine.(si connecté) |
| **Ressources et tables** | `users` (joueurs, avec rôle `player` ou `admin`) et `stats` (ennemis tués au total, meilleur temps de survie, meilleur niveau), liées par `user_id`. On comprends qu'on pourrais avoir un troisième et meme un quatrième table, exemple `runs` (sauvegarde chaque partie du user); mais la version courante du jeu est parfaitement exécutable avec seulement `users` et `stats`.|
| **Validation côté serveur** | Le serveur valide la connexion de l'utilisateur avec un username et password (401 si erreur). Le serveur note l'heure de début de chaque partie et plafonne le temps reçu au temps réel écoulé. Il refuse un résultat sans partie en cours (409) ou envoyé deux fois, valide chaque champ (400, une erreur par champ), vérifie que le nombre d'ennemis tués est plausible pour le temps joué, puis calcule lui-même le total et les meilleurs scores. Limite : le jeu s'exécute dans le navigateur, le serveur ne voit pas les coups, seulement le résultat. |
| **Les quatre opérations** | Ressource compte et stats : créer (`POST /api/auth/register` crée le joueur et ses stats), lire (`GET /api/stats/me`), modifier (`PATCH /api/stats/me`, modifie propre stats), supprimer (`DELETE /api/auth/me`, qui supprime le compte et aussi les stats du joueur). |
| **Autorisation** | 401 sans jeton valide. Chaque route de stats utilise l'identité du jeton : un joueur ne peut modifier que ses propres stats.  \. Le panneau Settings de l'interface s'adapte au rôle : l'admin peut appliquer une amélioration sur commande. |

## Tech Stack

- **Frontend:** Vue 3, Vue Router, TypeScript, Vite, Canvas
- **Backend:** Node.js, Express, JavaScript
- **Base de données:** SQLite (`better-sqlite3`)

