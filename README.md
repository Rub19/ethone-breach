# ⚡ ETHONE: BREACH (v7.0.0)

> **Jeu web complet de cyber-infiltration tactique fictive en HTML5 / CSS3 / JavaScript Vanilla.**
> Fonctionne directement dans tout navigateur moderne, fluide sur PC et mobile, sans backend obligatoire et sans dépendance externe.

---

## 🎮 Présentation du Jeu

Dans **ETHONE: BREACH**, vous incarnez un opérateur d'élite opérant dans l'ombre du cyber-espace. Votre mission : pénétrer les infrastructures virtuelles des plus puissantes corporations (Aegis Dynamics, ChronoSys, NeuraLink Grid, CipherCore) et atteindre le sanctuaire suprême de l'intelligence réseau : le **Noyau ETHONE**.

### ✨ Caractéristiques Clés (v7.0.0)
- **100% Fonctionnel & Jouable** : Aucun bouton inerte, aucune fonctionnalité fictive, aucune maquette.
- **Campagne Scénarisée en 5 Actes (20 Opérations)** :
  - **Acte I (M01-M05)** : *L'Ombre du Réseau* — Pénétration des relais périphériques et découverte des premières anomalies signées ETHONE.
  - **Acte II (M06-M10)** : *L'Infiltration Corporative* — Infiltration des filiales sous tutelle (StratusCorp, HexaBank, Panopticon, GeneSys, Aegis Dynamics).
  - **Acte III (M11-M15)** : *La Contre-Attaque Militaire* — Contre-mesures létales, traçage actif, satellites laser et serveurs sous-marins.
  - **Acte IV (M16-M19)** : *L'Étau Critique* — Sabotage des calculateurs quantiques, de la fibre optique mondiale et de la Citadelle Black ICE.
  - **Acte V (M20)** : *L'Intrusion Suprême* — Confrontation chirurgicale en 6 phases au Cœur du Réseau ETHONE // APEX CORE.
- **Évaluation de Maîtrise & Rang S+** : Checklist debriefing rigoureuse (Chrono par, Détection < 20%, Précision ≥ 95%, Objectif secondaire optionnel) pour chaque opération.
- **Mode Exploration Résiduelle (Endless Breach)** : Incursion procédurale infinie à difficulté exponentielle, multiplicateur de score dynamique et records personnels.
- **Mode Score Attack** : Incursion pure sans matériel d'assistance pour tester votre dextérité brute.
- **Internationalisation Intégrale (FR / EN)** : Moteur i18n maison réactif avec parité stricte à 100% sur plus de 590 clés localisées.
- **Pipeline Tactique Infiltration en Temps Réel** : Visualisation continue des phases opérationnelles (`[Accès] ➔ [Pivot] ➔ [Exfiltration]`) et des objectifs contextualisés.
- **Séquence Cinématique d'Extraction** : Overlay de déconnexion et de découplage furtif avec audio triomphal à chaque opération réussie.
- **Archives d'Intel Classifiées Déblocables** : 20 fragments de télémesure et de mémos secrets déchiffrés au fil des victoires, consultables dans le Dossier Opérateur.
- **Défi Quotidien ("DAILY BREACH")** : Intrusion journalière renouvelée à minuit par calcul déterministe (Mulberry32) avec modificateurs et récompenses doublées.
- **6 Mini-Jeux de Sécurité Fictive Distincts** :
  1. **Handshake & Port Sync** : Oscilloscope interactif de synchronisation de porteuse (±1/±5 MHz) et validation des ports pairs.
  2. **Contournement de Firewall** : Grille procédurale avec support clavier (Flèches/ZQSD/WASD), patrouilles ICE et caches de données.
  3. **Cryptographie Fictive** : Matrice de déchiffrement hexadécimal, masquage binaire et dé-sélection individuelle fluide par clic.
  4. **Séquences Logiques** : Déduction séquentielle rapide avec raccourcis clavier [1-4] et explications didactiques.
  5. **Routage de Nœuds Réseau** : Circuit topologique avec relais rotatifs à 90° et propagation visuelle animée du flux.
  6. **Extraction de Données** : Siphonnage sous pression avec zone critique centrale (Combo 2x) au timing précis.
- **Audio Procédural Doux (Web Audio API)** : Drone spatial harmonique et bruitages filtrés avec persistance des préférences.
- **Marché Noir & Synergie Pré-Mission** : Recommandation d'exploit intégrée au briefing d'opération avec achat en 1 clic, thèmes de terminal et titres d'opérateur.
- **Progression Complète** : XP, Niveaux d'accréditation, Titres d'opérateur, Rangs de mission (S+, S, A, B, C), Multiplicateur de combo (x1 à x5), et 15 Succès déblocables.
- **Sauvegarde Automatique Assainie** : Persistance intégrale et sécurisée via `localStorage`.

---

## 🚀 Comment Lancer et Jouer

Le jeu est 100% autonome. Vous pouvez le lancer de deux manières simples :

### Méthode 1 : Ouverture Directe
Double-cliquez simplement sur le fichier `index.html` pour l'ouvrir dans votre navigateur favori (Chrome, Edge, Firefox, Safari).

### Méthode 2 : Serveur Local (Optionnel)
Depuis le dossier `C:\Users\storm\.gemini\antigravity\scratch\ethone-breach` :
```powershell
python -m http.server 8080
```
Puis ouvrez [http://localhost:8080](http://localhost:8080) dans votre navigateur.

---

## 📂 Structure du Projet

```
ethone-breach/
├── index.html                  # Interface terminal principale & HUD responsive
├── README.md                   # Documentation complète du jeu
├── css/
│   └── style.css               # Thème Cyberpunk / Terminal, scanlines CRT et mise en page responsive
└── js/
    ├── i18n/
    │   ├── i18n.js             # Moteur de localisation dynamique et réactif
    │   ├── fr.js               # Catalogue linguistique français (590 clés)
    │   └── en.js               # Catalogue linguistique anglais (590 clés)
    ├── audio.js                # Synthétiseur Web Audio natif (bips, alertes, musique ambient)
    ├── storage.js              # Gestionnaire de persistance localStorage (profil, stats, inventaire)
    ├── missions.js             # Base de données complète des 20 missions réparties sur 4 Tiers
    ├── achievements.js         # Moteur de 15 succès, toasts visuels et récompenses
    ├── shop.js                 # Boutique d'exploits, thèmes visuels et titres
    ├── minigames/
    │   ├── handshake.js        # Mini-jeu 1 : Oscilloscope & synchronisation de ports
    │   ├── firewall.js         # Mini-jeu 2 : Grille de pare-feu et évitement d'ICE
    │   ├── crypto.js           # Mini-jeu 3 : Matrice cryptographique & déchiffrement
    │   ├── sequence.js         # Mini-jeu 4 : Résolution de séquences algorithmiques
    │   ├── nodes.js            # Mini-jeu 5 : Routage de nœuds & relais orientables
    │   └── extraction.js       # Mini-jeu 6 : Siphonnage de mémoire tampon en temps réel
    └── game.js                 # Boucle de jeu, gestionnaire d'état, chronomètres et calcul des rangs
```

---

## 🎯 Manuel des 6 Mini-Jeux

| Mini-Jeu | Objectif & Contrôles | Astuce Tactique |
| :--- | :--- | :--- |
| **1. Handshake** | Glissez le curseur de fréquence pour aligner votre onde sur l'onde cible (LOCK 100%), puis cliquez sur les ports ayant un Checksum PAIR. | Ne touchez pas aux ports impairs sous peine d'augmenter votre traçage de +15%. |
| **2. Firewall** | Cliquez sur les nœuds adjacents autorisés pour tracer une route de l'entrée [START] vers le cœur [CORE]. | Récoltez les nœuds [DATA] pour un bonus de score, et utilisez l'exploit *ICE-Breaker* pour dissoudre les pièges. |
| **3. Crypto** | Cliquez sur les fragments hexadécimaux ou symboliques qui valident la règle logique affichée (parité, masquage ou symboles). | L'exploit *Ver de Déchiffrement* élimine instantanément les fausses clés. |
| **4. Séquence** | Déterminez la valeur manquante [ ? ] de la suite (arithmétique, géométrique, Fibonacci, décalages binaires) parmi 4 choix. | Chaque bonne réponse consécutive augmente votre multiplicateur de score global. |
| **5. Nœuds Réseau** | Cliquez sur les relais pour les faire pivoter de 90° et rétablir le flux continu depuis l'entrée [ALPHA] jusqu'au serveur [OMEGA]. | Observez les lignes d'alimentation qui s'allument en vert néon dès qu'elles sont connectées. |
| **6. Extraction** | Appuyez sur la **Barre d'espace** ou cliquez sur le bouton quand le curseur traverse la zone verte d'alignement. | Enchaînez les réussites sans faute pour déclencher un combo de vidage double (+2 paquets d'un coup). |

---

## 🛡️ Arsenal du Marché Noir (Exploits)

- ⚡ **Overclock Tactique** (250 CR) : Ajoute +15 secondes d'urgence au compte à rebours de la mission.
- 🧊 **Sonde ICE-Breaker** (350 CR) : Neutralise immédiatement 2 nœuds de défense ICE dans le Pare-feu.
- 🐛 **Ver de Déchiffrement** (300 CR) : Élimine les fausses clés cryptographiques et surligne les bonnes entrées.
- 📡 **Sniffeur de Paquets+** (400 CR) : Augmente le score final et les crédits récoltés de +50%.
- 💥 **Décharge EMP** (500 CR) : Court-circuite la détection ennemie et remet la jauge de trace à 0%.
