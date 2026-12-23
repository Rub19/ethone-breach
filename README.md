<!-- ░░ HEADER ░░ -->
<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,50:38BDF8,100:0d1117&height=110&section=header" width="100%" />

  <h1>ETHONE: BREACH</h1>
  <p><strong>Jeu web de cyber-infiltration tactique en HTML5, CSS3 et JavaScript Vanilla (v7.0.0)</strong></p>

  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&size=14&pause=1400&color=38BDF8&center=true&vCenter=true&width=480&lines=Campagne+en+5+Actes+%2F+20+Operations;6+mini-jeux+de+securite+fictive+%26+Web+Audio+API;100%25+autonome+sur+navigateur+%E2%80%94+FR+%2F+EN" alt="ETHONE: BREACH" />

  <br/><br/>

  <p>
    <img src="https://img.shields.io/badge/Version-7.0.0-0d1117?style=for-the-badge&logo=javascript&logoColor=38BDF8&labelColor=161b22" alt="Version" />
    <img src="https://img.shields.io/badge/i18n-FR%20%2F%20EN%20(590%2B%20clés)-0d1117?style=for-the-badge&logo=googletranslate&logoColor=38BDF8&labelColor=161b22" alt="i18n" />
    <img src="https://img.shields.io/badge/Runtime-Zero%20dépendance-0d1117?style=for-the-badge&logo=html5&logoColor=38BDF8&labelColor=161b22" alt="Zero dependency" />
  </p>

  <p>
    <img src="https://skillicons.dev/icons?i=html,css,js" alt="Stack" />
  </p>
</div>

<br/>

<div align="center">
  <img src="docs/readme/terminal.jpg" alt="Terminal d’accueil d’ETHONE: BREACH" width="860" />
</div>

<br/>

## Présentation

Dans **ETHONE: BREACH**, vous incarnez un opérateur d'élite chargé d'infiltrer les infrastructures de grandes corporations fictives (*Aegis Dynamics*, *ChronoSys*, *NeuraLink Grid*, *CipherCore*) jusqu'au **Noyau ETHONE**. Le jeu fonctionne directement dans n'importe quel navigateur moderne sur PC ou mobile, sans backend ni dépendance externe.

### Caractéristiques principales

- **Campagne scénarisée en 5 Actes (20 Opérations)** :
  - **Acte I (M01–M05)** : *L'Ombre du Réseau* — Relais périphériques et premières anomalies ETHONE.
  - **Acte II (M06–M10)** : *L'Infiltration Corporative* — StratusCorp, HexaBank, Panopticon, GeneSys, Aegis Dynamics.
  - **Acte III (M11–M15)** : *La Contre-Attaque Militaire* — Traçage actif, satellites laser et serveurs sous-marins.
  - **Acte IV (M16–M19)** : *L'Étau Critique* — Calculateurs quantiques, fibre mondiale et Citadelle Black ICE.
  - **Acte V (M20)** : *L'Intrusion Suprême* — Confrontation en 6 phases au cœur d'ETHONE // APEX CORE.
- **Modes supplémentaires** : *Endless Breach* (incursion procédurale infinie), *Score Attack* (sans exploits) et *Daily Breach* (défi quotidien déterministe via Mulberry32 à minuit).
- **Évaluation &amp; Progression** : Rangs `S+` à `C`, chrono par, détection &lt; 20 %, précision ≥ 95 %, multiplicateur de combo (`x1` à `x5`), XP, niveaux d'accréditation, 15 succès et 20 archives classifiées.
- **Pipeline tactique &amp; Cinématique** : Suivi temps réel (`[Accès] → [Pivot] → [Exfiltration]`) et séquence de découplage audio/visuelle en fin de mission.
- **Audio procédural (Web Audio API)** : Synthétiseur natif (drone spatial, alertes, bruitages filtrés) avec préférences persistées.
- **Internationalisation complète (FR / EN)** : Moteur i18n réactif à parité stricte sur plus de 590 clés.
- **Persistance locale** : Sauvegarde automatique via `localStorage`.

<br/>

## Lancer le jeu

```powershell
# Ouverture directe : ouvrir index.html dans un navigateur
# Ou via un serveur local léger :
python -m http.server 8080
```

Ouvrir ensuite [http://localhost:8080](http://localhost:8080).

<br/>

## Manuel des 6 mini-jeux

| Mini-jeu | Objectif &amp; contrôles | Astuce tactique |
| :--- | :--- | :--- |
| **1. Handshake** | Aligner l'onde avec le curseur de fréquence (`LOCK 100%`) puis valider les ports à Checksum PAIR | Éviter les ports impairs (+15 % de traçage) |
| **2. Firewall** | Tracer une route de `[START]` vers `[CORE]` sur la grille (clic ou Flèches / ZQSD / WASD) | Collecter `[DATA]` pour le score et utiliser *ICE-Breaker* contre les patrouilles |
| **3. Crypto** | Sélectionner les fragments hexadécimaux ou symboliques répondant à la règle logique | *Ver de Déchiffrement* élimine les fausses clés |
| **4. Séquence** | Trouver la valeur manquante `[ ? ]` (arithmétique, géométrique, Fibonacci, binaire) via `[1-4]` | Les séries sans faute boostent le multiplicateur |
| **5. Nœuds Réseau** | Pivoter les relais à 90° pour relier `[ALPHA]` à `[OMEGA]` | Les lignes alimentées s'illuminent en temps réel |
| **6. Extraction** | Appuyer sur `Espace` ou cliquer lorsque le curseur traverse la zone critique | Les enchaînements parfaits déclenchent un combo `2x` |

<br/>

## Arsenal du Marché Noir

| Exploit | Coût | Effet |
| :--- | :--- | :--- |
| **Overclock Tactique** | 250 CR | Ajoute +15 secondes au compte à rebours |
| **Ver de Déchiffrement** | 300 CR | Élimine les fausses clés et surligne les bonnes entrées |
| **Sonde ICE-Breaker** | 350 CR | Neutralise 2 nœuds de défense ICE dans le Pare-feu |
| **Sniffeur de Paquets+** | 400 CR | Augmente le score final et les crédits de +50 % |
| **Décharge EMP** | 500 CR | Remet la jauge de traçage ennemie à 0 % |

<br/>

## Structure du projet

```text
ethone-breach/
├── index.html                  # Interface terminal & HUD responsive
├── css/style.css               # Thème Cyberpunk / CRT scanlines
├── test_v4_mastery.js          # Tests QA v4
├── test_v7_final_qa.js         # Tests QA v7
└── js/
    ├── i18n/                   # Moteur i18n + catalogues fr.js / en.js
    ├── audio.js                # Synthétiseur Web Audio API
    ├── storage.js              # Persistance localStorage
    ├── missions.js             # 20 missions sur 5 Actes
    ├── achievements.js         # 15 succès & notifications
    ├── shop.js                 # Exploits, thèmes & titres
    ├── minigames/              # handshake, firewall, crypto, sequence, nodes, extraction
    └── game.js                 # Boucle principale, états & calcul des rangs
```

## Déroulement d’une mission

```mermaid
flowchart LR
    A[Accès] --> B[Pivot] --> C[Exfiltration] --> R[Rang S+ à C<br/>XP et crédits]
    R --> M[Marché noir] --> A
```

<br/>

<!-- ░░ FOOTER ░░ -->
<div align="center">
  <br/>
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,50:38BDF8,100:0d1117&height=80&section=footer" width="100%" />
</div>
