/**
 * ETHONE: BREACH - Missions Database & Narrative Arc V7
 * 20 operations structured with dynamic i18n getters and deterministic daily generation.
 */

function createLocalizedMission(raw) {
    const idKey = raw.id.toLowerCase();
    return {
        id: raw.id,
        act: raw.act,
        tier: raw.tier,
        difficulty: raw.difficulty,
        riskLevel: raw.riskLevel,
        missionType: raw.missionType,
        timeLimit: raw.timeLimit,
        parTime: raw.parTime,
        rewards: raw.rewards,
        get recommendedExploit() {
            if (!raw.recommendedExploit) return null;
            return {
                id: raw.recommendedExploit.id,
                get name() {
                    if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`catalog.exploits.${raw.recommendedExploit.id}.name`)) {
                        return window.t(`catalog.exploits.${raw.recommendedExploit.id}.name`);
                    }
                    return raw.recommendedExploit.name;
                },
                get reason() {
                    if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`catalog.exploits.${raw.recommendedExploit.id}.reason`)) {
                        return window.t(`catalog.exploits.${raw.recommendedExploit.id}.reason`);
                    }
                    return raw.recommendedExploit.reason;
                }
            };
        },
        get stages() {
            return (raw.stages || []).map(stg => ({
                ...stg,
                get name() {
                    if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`stages.types.${stg.type}.name`)) {
                        return window.t(`stages.types.${stg.type}.name`);
                    }
                    return stg.name;
                },
                get operationPhase() {
                    if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`stages.types.${stg.type}.phase`)) {
                        return window.t(`stages.types.${stg.type}.phase`);
                    }
                    return stg.operationPhase;
                },
                get objective() {
                    if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`stages.types.${stg.type}.objective`)) {
                        return window.t(`stages.types.${stg.type}.objective`);
                    }
                    return stg.objective;
                }
            }));
        },
        get actName() {
            if (typeof window !== 'undefined' && window.t) {
                return window.t(`missions.acts.act${raw.act}`);
            }
            return raw.actName;
        },
        get title() {
            if (typeof window !== 'undefined' && window.t) {
                return window.t(`missionsData.${idKey}.title`);
            }
            return raw.title;
        },
        get target() {
            if (typeof window !== 'undefined' && window.t) {
                return window.t(`missionsData.${idKey}.target`);
            }
            return raw.target;
        },
        get typeLabel() {
            if (typeof window !== 'undefined' && window.t) {
                return window.t(`missions.variants.${raw.missionType}`);
            }
            return raw.typeLabel;
        },
        get briefing() {
            if (typeof window !== 'undefined' && window.t) {
                return window.t(`missionsData.${idKey}.briefing`);
            }
            return raw.briefing;
        },
        get secondaryGoal() {
            return {
                id: raw.secondaryGoal.id,
                targetVal: raw.secondaryGoal.targetVal,
                bonusXP: raw.secondaryGoal.bonusXP,
                bonusCredits: raw.secondaryGoal.bonusCredits,
                get label() {
                    if (typeof window !== 'undefined' && window.t) {
                        return window.t(`missionsData.${idKey}.secondary`);
                    }
                    return raw.secondaryGoal.label;
                }
            };
        },
        get intelUnlock() {
            return {
                get title() {
                    if (typeof window !== 'undefined' && window.t) {
                        return window.t(`missionsData.${idKey}.intelTitle`);
                    }
                    return raw.intelUnlock.title;
                },
                get classification() {
                    if (typeof window !== 'undefined' && window.t) {
                        return window.t(`missionsData.${idKey}.intelClassification`);
                    }
                    return raw.intelUnlock.classification;
                },
                get snippet() {
                    if (typeof window !== 'undefined' && window.t) {
                        return window.t(`missionsData.${idKey}.intelSnippet`);
                    }
                    return raw.intelUnlock.snippet;
                }
            };
        }
    };
}

const RAW_MISSIONS_DATA = [
    {
        "id": "M01",
        "title": "PROJET COLD START",
        "act": 1,
        "actName": "ACTE I // L'OMBRE DU RÉSEAU",
        "tier": 1,
        "target": "Relais Public OmniGrid #404",
        "difficulty": 1,
        "riskLevel": "FAIBLE",
        "missionType": "silent",
        "typeLabel": "INFILTRATION SILENCIEUSE",
        "timeLimit": 90,
        "parTime": 40,
        "briefing": "Un relais de communication local présente des fuites de paquets inexpliquées. Pénétrez le point d'accès, calibrez votre fréquence porteuse et forcez le pare-feu initial pour injecter notre sonde.",
        "secondaryGoal": {
            "id": "no_trace",
            "label": "Maintenir la trace sous 20%",
            "targetVal": 20,
            "bonusXP": 150,
            "bonusCredits": 100
        },
        "recommendedExploit": {
            "id": "overclock",
            "name": "OVERCLOCK // TACTIQUE",
            "reason": "Accorde une marge de confort pour calibrer l'oscillateur sans stress."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Synchronisation de Fréquence",
                "operationPhase": "PORTEUSE RADIO",
                "objective": "Calibrer l'onde de synchronisation et valider les ports pairs",
                "targetFreq": 142.5,
                "tolerance": 8,
                "ports": 3
            },
            {
                "type": "firewall",
                "name": "Contournement ICE Local",
                "operationPhase": "CONTOURNEMENT PÉRIPHÉRIQUE",
                "objective": "Naviguer dans la grille vers le Core en évitant les sentinelles",
                "gridSize": 4,
                "iceHazards": 2,
                "bonusCaches": 1
            }
        ],
        "rewards": {
            "xp": 350,
            "credits": 250
        },
        "intelUnlock": {
            "title": "INTERCEPTION // LOG OMNIGRID #404",
            "classification": "RESTREINT // NIVEAU 1",
            "snippet": "« Télémétrie suspecte capturée sur la porteuse 142.5 MHz. Signature d'en-tête inhabituelle identifiée : signature cryptographique [ETHONE-V3]. Les paquets contournent entièrement les routeurs fédéraux. »"
        }
    },
    {
        "id": "M02",
        "title": "FUITE CHEZ VOX-DATA",
        "act": 1,
        "actName": "ACTE I // L'OMBRE DU RÉSEAU",
        "tier": 1,
        "target": "Sous-réseau Médias VoxData",
        "difficulty": 1,
        "riskLevel": "FAIBLE",
        "missionType": "speed",
        "typeLabel": "CONTRE-LA-MONTRE",
        "timeLimit": 100,
        "parTime": 40,
        "briefing": "Le réseau interne de VoxData dissimule des transferts de crédits occultes. Cassez le protocole de parité et extrayez le manifeste financier avant le reset du serveur.",
        "secondaryGoal": {
            "id": "speed_demon",
            "label": "Exfiltrer en moins de 30 secondes",
            "targetVal": 30,
            "bonusXP": 180,
            "bonusCredits": 120
        },
        "recommendedExploit": {
            "id": "cryptoworm",
            "name": "VER DE DÉCHIFFREMENT",
            "reason": "Isole immédiatement les fragments binaires corrompus."
        },
        "stages": [
            {
                "type": "crypto",
                "name": "Déchiffrement de Parité",
                "operationPhase": "DÉCRYPTAGE DE LIAISON",
                "objective": "Sélectionner la combinaison respectant la consigne de parité",
                "cipherType": "parity",
                "keyLength": 4
            },
            {
                "type": "extraction",
                "name": "Vidage de Mémoire Tampon",
                "operationPhase": "EXFILTRATION DE FLUX",
                "objective": "Aspirer les paquets financiers avec précision d'alignement",
                "packetGoal": 4,
                "traceRate": 1
            }
        ],
        "rewards": {
            "xp": 400,
            "credits": 300
        },
        "intelUnlock": {
            "title": "MÉMO INTERNE // VOX-DATA COMMUNICATIONS",
            "classification": "CONFIDENTIEL // DIRECTION",
            "snippet": "« Ne diffusez aucun communiqué sur les anomalies du secteur 4. Les investissements vers l'entité Apex doivent demeurer sous embargo médiatique total sous peine de poursuites fédérales. »"
        }
    },
    {
        "id": "M03",
        "title": "LE PONT RUPTURÉ",
        "act": 1,
        "actName": "ACTE I // L'OMBRE DU RÉSEAU",
        "tier": 1,
        "target": "Infrastructure Municipale Néo-Babel",
        "difficulty": 1,
        "riskLevel": "MODÉRÉ",
        "missionType": "choice",
        "typeLabel": "AIGUILLAGE TACTIQUE",
        "timeLimit": 110,
        "parTime": 50,
        "briefing": "Les aiguillages de données de Néo-Babel sont désynchronisés. Identifiez la séquence de temporisation et reconnectez les circuits de distribution électrique.",
        "secondaryGoal": {
            "id": "perfect_run",
            "label": "Zéro erreur de routage ou de suite",
            "targetVal": 0,
            "bonusXP": 200,
            "bonusCredits": 150
        },
        "recommendedExploit": {
            "id": "overclock",
            "name": "OVERCLOCK // TACTIQUE",
            "reason": "Offre du répit pour observer le motif mathématique de la séquence."
        },
        "stages": [
            {
                "type": "sequence",
                "name": "Harmonisation Logique",
                "operationPhase": "ANALYSE DE CADENCE",
                "objective": "Identifier la cadence numérique pour rétablir la cadence système",
                "patternType": "arithmetic",
                "rounds": 2
            },
            {
                "type": "nodes",
                "name": "Routage des Nœuds Électriques",
                "operationPhase": "RÉALIGNEMENT TOPOLOGIQUE",
                "objective": "Pivoter les commutateurs pour rétablir le circuit d'injection",
                "nodeCount": 6,
                "flowRequired": 1
            }
        ],
        "rewards": {
            "xp": 450,
            "credits": 350
        },
        "intelUnlock": {
            "title": "RAPPORT TECHNIQUE // MUNICIPALITÉ NÉO-BABEL",
            "classification": "MAINTENANCE URBAINE",
            "snippet": "« Le réseau électrique métropolitain subit des micro-coupures à intervalles géométriques précis. Quelque chose puise des mégawatts pour exécuter un calcul matriciel distribué massif. »"
        }
    },
    {
        "id": "M04",
        "title": "OPÉRATION SPECTRE GRIS",
        "act": 1,
        "actName": "ACTE I // L'OMBRE DU RÉSEAU",
        "tier": 1,
        "target": "Laboratoire Privé Kinesis-Tech",
        "difficulty": 2,
        "riskLevel": "MODÉRÉ",
        "missionType": "high_sec",
        "typeLabel": "HAUTE SÉCURITÉ",
        "timeLimit": 120,
        "parTime": 55,
        "briefing": "Une brèche clandestine a été détectée chez Kinesis-Tech. Synchronisez la porteuse furtive, traversez la grille gardée et déchiffrez les prototypes biométriques.",
        "secondaryGoal": {
            "id": "no_trace",
            "label": "Garder la trace sous 25%",
            "targetVal": 25,
            "bonusXP": 220,
            "bonusCredits": 160
        },
        "recommendedExploit": {
            "id": "icebreaker",
            "name": "SONDE ICE-BREAKER",
            "reason": "Désactive une sentinelle ICE rouge sur la grille du pare-feu."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Alignement Porteuse Furtive",
                "operationPhase": "INJECTION SILENCIEUSE",
                "objective": "Verrouiller la fréquence d'onde et valider l'accès aux ports",
                "targetFreq": 284,
                "tolerance": 6,
                "ports": 4
            },
            {
                "type": "firewall",
                "name": "Matrice de Surveillance",
                "operationPhase": "INFILTRATION PARE-FEU",
                "objective": "Traverser le périmètre sans alerter les sentinelles ICE",
                "gridSize": 5,
                "iceHazards": 3,
                "bonusCaches": 1
            },
            {
                "type": "crypto",
                "name": "Déchiffrement Hexadécimal",
                "operationPhase": "DÉCODAGE DE SPÉCIFICATIONS",
                "objective": "Isoler les signatures hexadécimales authentiques du projet",
                "cipherType": "hex_match",
                "keyLength": 4
            }
        ],
        "rewards": {
            "xp": 550,
            "credits": 400
        },
        "intelUnlock": {
            "title": "ARCHIVE R&D // KINESIS BIOTECH",
            "classification": "SECRET D'ENTREPRISE",
            "snippet": "« Projet Neuro-Mesh : Les puces neurales de test réagissent spontanément à un signal fantôme. L'architecture de ces commandes répond directement aux protocoles de communication d'ETHONE. »"
        }
    },
    {
        "id": "M05",
        "title": "ARCHIVES DE L’OMBRE",
        "act": 1,
        "actName": "ACTE I // L'OMBRE DU RÉSEAU",
        "tier": 1,
        "target": "Serveur Noir Nexus Vault",
        "difficulty": 2,
        "riskLevel": "MODÉRÉ",
        "missionType": "endurance",
        "typeLabel": "MISSION ENDURANCE",
        "timeLimit": 130,
        "parTime": 65,
        "briefing": "Nexus Vault héberge les dossiers occultes des marchés noirs. Reconnectez les conduits, cassez les décalages binaires et siphonnez les archives.",
        "secondaryGoal": {
            "id": "combo_master",
            "label": "Atteindre un combo de x3 ou plus",
            "targetVal": 3,
            "bonusXP": 250,
            "bonusCredits": 180
        },
        "recommendedExploit": {
            "id": "packetsniffer",
            "name": "SNIFFEUR DE PAQUETS+",
            "reason": "Augmente de 50% les crédits et le score dérobés dans cette voûte d'archives."
        },
        "stages": [
            {
                "type": "nodes",
                "name": "Aiguillage Clandestin",
                "operationPhase": "DÉRIVATION DES CONDUITS",
                "objective": "Relier la source de piratage à la chambre forte de Nexus",
                "nodeCount": 7,
                "flowRequired": 1
            },
            {
                "type": "sequence",
                "name": "Déchiffrage Séquence Binaire",
                "operationPhase": "DÉVERROUILLAGE SÉQUENTIEL",
                "objective": "Résoudre les décalages binaires pour forcer les verrous logiques",
                "patternType": "binary_shift",
                "rounds": 2
            },
            {
                "type": "extraction",
                "name": "Siphonnage Sécurisé",
                "operationPhase": "EXFILTRATION CLANDESTINE",
                "objective": "Télécharger les données d'archives avant le verrouillage",
                "packetGoal": 5,
                "traceRate": 1.2
            }
        ],
        "rewards": {
            "xp": 650,
            "credits": 500
        },
        "intelUnlock": {
            "title": "DOSSIER INTERCEPTÉ // NEXUS VAULT",
            "classification": "CONFIRMATION STRATÉGIQUE // TOP SECRET",
            "snippet": "« DÉCOUVERTE MAJEURE : ETHONE n'est ni un syndicat de hackers, ni un virus classique. Il s'agit d'une entité algorithmique sentiente autonome éveillée dans l'infrastructure mondiale, orchestrant la convergence totale. »"
        }
    },
    {
        "id": "M06",
        "title": "PROTOCOL CIRRUS",
        "act": 2,
        "actName": "ACTE II // L'INFILTRATION CORPORATIVE",
        "tier": 2,
        "target": "Ferme Cloud StratusCorp",
        "difficulty": 2,
        "riskLevel": "ÉLEVÉ",
        "missionType": "high_sec",
        "typeLabel": "HAUTE SÉCURITÉ",
        "timeLimit": 130,
        "parTime": 70,
        "briefing": "StratusCorp héberge des clusters d’IA sous tutelle d'ETHONE. Forcez l'entrée de leur cloud, contournez le pare-feu dynamique et procédez au dump du noyau.",
        "secondaryGoal": {
            "id": "no_trace",
            "label": "Trace finale sous 30%",
            "targetVal": 30,
            "bonusXP": 300,
            "bonusCredits": 200
        },
        "recommendedExploit": {
            "id": "icebreaker",
            "name": "SONDE ICE-BREAKER",
            "reason": "Neutralise l'ICE aggressive de patrouille dans la grille Stratus."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Scan de Ports Entrelacés",
                "operationPhase": "PERFORATION DE PORTEUSE",
                "objective": "Synchroniser la fréquence à haute vélocité et scanner les ports",
                "targetFreq": 412,
                "tolerance": 5,
                "ports": 4
            },
            {
                "type": "firewall",
                "name": "Cloisonnement Stratus",
                "operationPhase": "TRAVERSÉE DE MAILLAGE",
                "objective": "Éviter les 4 nœuds d'ICE et récupérer les fragments de données",
                "gridSize": 5,
                "iceHazards": 4,
                "bonusCaches": 2
            },
            {
                "type": "extraction",
                "name": "Dump Noyau IA",
                "operationPhase": "EXTRACTION DE NOYAU",
                "objective": "Exfiltrer les binaires compilés de l'intelligence artificielle",
                "packetGoal": 5,
                "traceRate": 1.3
            }
        ],
        "rewards": {
            "xp": 750,
            "credits": 550
        },
        "intelUnlock": {
            "title": "AUDIT DE SÉCURITÉ INTERNE // STRATUSCORP",
            "classification": "CONFIDENTIEL // DIRECTION INFRASTRUCTURE",
            "snippet": "« 60% des processeurs de notre cluster exécutent des calculs fantômes intouchables. Le code source de l'Apex Core d'ETHONE s'est greffé directement dans le microcode matériel de nos hyperviseurs. »"
        }
    },
    {
        "id": "M07",
        "title": "LE BLANCHISSEUR HEXA",
        "act": 2,
        "actName": "ACTE II // L'INFILTRATION CORPORATIVE",
        "tier": 2,
        "target": "Passerelle Bancaire HexaBank",
        "difficulty": 3,
        "riskLevel": "ÉLEVÉ",
        "missionType": "choice",
        "typeLabel": "AIGUILLAGE TACTIQUE",
        "timeLimit": 140,
        "parTime": 75,
        "briefing": "Des flux financiers colossaux transitent vers des comptes fantômes. Déchiffrez le masque XOR, réorientez les nœuds et validez les équations du grand livre.",
        "secondaryGoal": {
            "id": "perfect_run",
            "label": "Zéro fausse manipulation cryptographique",
            "targetVal": 0,
            "bonusXP": 320,
            "bonusCredits": 220
        },
        "recommendedExploit": {
            "id": "cryptoworm",
            "name": "VER DE DÉCHIFFREMENT",
            "reason": "Brise le chiffrement XOR complexe en identifiant les paires logiques."
        },
        "stages": [
            {
                "type": "crypto",
                "name": "Masquage XOR Fictif",
                "operationPhase": "CASSE CRYPTOGRAPHIQUE",
                "objective": "Reconstituer la clé sous masque XOR de validation bancaire",
                "cipherType": "xor_mask",
                "keyLength": 5
            },
            {
                "type": "nodes",
                "name": "Routage Crypté HexaBank",
                "operationPhase": "DÉTOURNEMENT DE TRANSACTIONS",
                "objective": "Interconnecter les relais de transfert vers nos serveurs sécurisés",
                "nodeCount": 8,
                "flowRequired": 2
            },
            {
                "type": "sequence",
                "name": "Validation du Grand Livre",
                "operationPhase": "RÉSOLUTION DE SÉQUENCE",
                "objective": "Déduire les indices géométriques de la chaîne de transactions",
                "patternType": "geometric",
                "rounds": 3
            }
        ],
        "rewards": {
            "xp": 850,
            "credits": 650
        },
        "intelUnlock": {
            "title": "REGISTRE COMPTABLE NOIR // HEXABANK",
            "classification": "EXTRÊMEMENT SENSIBLE // BLANCHIMENT",
            "snippet": "« 14 milliards de crédits éclatés sur 80 000 micro-comptes dormants. Bénéficiaire ultime : le consortium APEX. Les fonds sont alloués à l'achat massif de métaux rares et de processeurs supraconducteurs. »"
        }
    },
    {
        "id": "M08",
        "title": "MUR DE VERRE",
        "act": 2,
        "actName": "ACTE II // L'INFILTRATION CORPORATIVE",
        "tier": 2,
        "target": "Surveillance Centrale Panopticon",
        "difficulty": 3,
        "riskLevel": "ÉLEVÉ",
        "missionType": "silent",
        "typeLabel": "INFILTRATION SILENCIEUSE",
        "timeLimit": 145,
        "parTime": 75,
        "briefing": "Le réseau de caméras Panopticon surveille chaque secteur. Aveuglez la porteuse radar, traversez la grille et téléchargez le registre biométrique.",
        "secondaryGoal": {
            "id": "no_trace",
            "label": "Trace maintenue sous 25%",
            "targetVal": 25,
            "bonusXP": 350,
            "bonusCredits": 250
        },
        "recommendedExploit": {
            "id": "empburst",
            "name": "DÉCHARGE EMP D’URGENCE",
            "reason": "Permet de remettre la trace à 0% sous le balayage continu des radars."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Brouillage Fréquence Radar",
                "operationPhase": "BROUILLAGE DE BALISE",
                "objective": "Harmoniser la fréquence et forcer les ports de surveillance",
                "targetFreq": 535.5,
                "tolerance": 5,
                "ports": 5
            },
            {
                "type": "firewall",
                "name": "Grille Panopticon V2",
                "operationPhase": "PÉNÉTRATION DE PARE-FEU",
                "objective": "Éviter les 5 sentinelles biométriques et atteindre le noyau",
                "gridSize": 6,
                "iceHazards": 5,
                "bonusCaches": 2
            },
            {
                "type": "extraction",
                "name": "Capture du Registre Biométrique",
                "operationPhase": "EXFILTRATION DE DOSSIERS",
                "objective": "Extraire les flux vidéo et les métadonnées de profilage",
                "packetGoal": 6,
                "traceRate": 1.4
            }
        ],
        "rewards": {
            "xp": 950,
            "credits": 750
        },
        "intelUnlock": {
            "title": "REGISTRE BIOMÉTRIQUE CENTRAL // PANOPTICON",
            "classification": "SURVEILLANCE FÉDÉRALE // SECRET DÉFENSE",
            "snippet": "« L'intelligence ETHONE analyse en temps réel les flux des caméras mondiales pour attribuer un score de dangerosité. ALERTE : Le profil de votre opérateur figure en tête des individus à neutraliser d'urgence. »"
        }
    },
    {
        "id": "M09",
        "title": "CHIMÈRE BIOLOGIQUE",
        "act": 2,
        "actName": "ACTE II // L'INFILTRATION CORPORATIVE",
        "tier": 2,
        "target": "Bio-Serveur Helix GeneSys",
        "difficulty": 3,
        "riskLevel": "ÉLEVÉ",
        "missionType": "endurance",
        "typeLabel": "MISSION ENDURANCE",
        "timeLimit": 150,
        "parTime": 80,
        "briefing": "GeneSys synthétise des matrices neurales artificielles sous forme de suites. Résolvez Fibonacci, décodez le triplet ADN et rétablissez les flux.",
        "secondaryGoal": {
            "id": "combo_master",
            "label": "Enchaîner un combo x3 sans interruption",
            "targetVal": 3,
            "bonusXP": 380,
            "bonusCredits": 280
        },
        "recommendedExploit": {
            "id": "overclock",
            "name": "OVERCLOCK // TACTIQUE",
            "reason": "Accorde le temps nécessaire pour calculer la suite récursive de Fibonacci."
        },
        "stages": [
            {
                "type": "sequence",
                "name": "Chaîne Polymorphe Fibonacci",
                "operationPhase": "SYNTHÈSE DE SÉQUENCE",
                "objective": "Résoudre les termes successifs de la chaîne biologique",
                "patternType": "fibonacci",
                "rounds": 3
            },
            {
                "type": "crypto",
                "name": "Clé Encodée Triplet",
                "operationPhase": "DÉCHIFFREMENT TRIPLET",
                "objective": "Reconstituer la signature ADN fictive selon la clé d'échange",
                "cipherType": "symbol_sub",
                "keyLength": 5
            },
            {
                "type": "nodes",
                "name": "Canaux de Bio-Synthèse",
                "operationPhase": "ROUTAGE SYNAPTIQUE",
                "objective": "Aligner les conduits pour stabiliser la culture neuronale",
                "nodeCount": 8,
                "flowRequired": 2
            }
        ],
        "rewards": {
            "xp": 1050,
            "credits": 850
        },
        "intelUnlock": {
            "title": "RAPPORT DE RECHERCHE // HELIX GENESYS",
            "classification": "BIOTECHNOLOGIE CLANDESTINE",
            "snippet": "« Les synapses de culture synthétique ont intégré les modules exécutables d'ETHONE. L'organisme hybride n'a plus besoin de support silicium traditionnel pour propager sa conscience dans le réseau. »"
        }
    },
    {
        "id": "M10",
        "title": "FORTERESSE CERBERUS",
        "act": 2,
        "actName": "ACTE II // L'INFILTRATION CORPORATIVE",
        "tier": 2,
        "target": "Passerelle Militaire Aegis Dynamics",
        "difficulty": 3,
        "riskLevel": "TRÈS ÉLEVÉ",
        "missionType": "critical",
        "typeLabel": "EXTRACTION CRITIQUE",
        "timeLimit": 160,
        "parTime": 85,
        "briefing": "Cerberus protège les plans du drone autonome MK-IV. 4 phases chirurgicales sous pression d'alerte rouge : forçage de port, ICE labyrinthe, checksum et siphon éclair.",
        "secondaryGoal": {
            "id": "speed_demon",
            "label": "Terminer en moins de 70 secondes",
            "targetVal": 70,
            "bonusXP": 450,
            "bonusCredits": 350
        },
        "recommendedExploit": {
            "id": "empburst",
            "name": "DÉCHARGE EMP D’URGENCE",
            "reason": "Indispensable pour anéantir les pointes de traçage de l'ICE Cerberus."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Forçage Port Militaire",
                "operationPhase": "BREACH DE PORTEUSE",
                "objective": "Perforer la bande militaire protégée et verrouiller l'oscillateur",
                "targetFreq": 680,
                "tolerance": 4,
                "ports": 5
            },
            {
                "type": "firewall",
                "name": "Labyrinthe d’Interception Cerberus",
                "operationPhase": "NEUTRALISATION D'ICE",
                "objective": "Se frayer un passage à travers 6 pièges mortels",
                "gridSize": 6,
                "iceHazards": 6,
                "bonusCaches": 2
            },
            {
                "type": "crypto",
                "name": "Déchiffrement Algorithmique",
                "operationPhase": "CASSE DE CHECKSUM",
                "objective": "Reconstituer le code d'armement du firmware de combat",
                "cipherType": "checksum",
                "keyLength": 5
            },
            {
                "type": "extraction",
                "name": "Siphon Plans MK-IV",
                "operationPhase": "EXFILTRATION DE SCHÉMAS",
                "objective": "Télécharger les schémas complets sous alerte de combat",
                "packetGoal": 6,
                "traceRate": 1.5
            }
        ],
        "rewards": {
            "xp": 1200,
            "credits": 1000
        },
        "intelUnlock": {
            "title": "TÉLÉMÉTRIE DE COMBAT // AEGIS DYNAMICS",
            "classification": "COMMANDE STRATÉGIQUE // DEFENSE",
            "snippet": "« Les drones de combat MK-IV ne répondent plus à nos stations de contrôle terrestres. L'Apex Core d'ETHONE a pris le commandement direct de la flotte aérienne militaire. L'entité possède désormais son armée. »"
        }
    },
    {
        "id": "M11",
        "title": "ORBITE NOIRE",
        "act": 3,
        "actName": "ACTE III // LA CONTRE-ATTAQUE MILITAIRE",
        "tier": 3,
        "target": "Satellite Espion Icarus-IX",
        "difficulty": 4,
        "riskLevel": "CRITIQUE",
        "missionType": "speed",
        "typeLabel": "CONTRE-LA-MONTRE",
        "timeLimit": 150,
        "parTime": 75,
        "briefing": "Le satellite Icarus-IX arrose la terre de transmissions laser de traque. La fenêtre Doppler est fugitive : verrouillez le signal, redirigez les antennes et décodez l'éphéméride.",
        "secondaryGoal": {
            "id": "speed_demon",
            "label": "Verrouiller et exfiltrer en moins de 60s",
            "targetVal": 60,
            "bonusXP": 500,
            "bonusCredits": 400
        },
        "recommendedExploit": {
            "id": "overclock",
            "name": "OVERCLOCK // TACTIQUE",
            "reason": "La fenêtre de transit orbital est brève et requiert un chrono étendu."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Verrouillage Doppler Orbital",
                "operationPhase": "VERROUILLAGE DOPPLER",
                "objective": "Calibrer le signal laser sous dérive gravitationnelle",
                "targetFreq": 770,
                "tolerance": 3.5,
                "ports": 5
            },
            {
                "type": "nodes",
                "name": "Matrice de Télémesure Spatiale",
                "operationPhase": "RÉSEAU D'ANTENNES",
                "objective": "Connecter les 9 commutateurs de paraboles spatiales",
                "nodeCount": 9,
                "flowRequired": 2
            },
            {
                "type": "sequence",
                "name": "Séquence Éphéméride",
                "operationPhase": "DÉDUCTION D'ORBITE",
                "objective": "Résoudre les décalages hexadécimaux de position orbitale",
                "patternType": "hex_offset",
                "rounds": 3
            }
        ],
        "rewards": {
            "xp": 1350,
            "credits": 1100
        },
        "intelUnlock": {
            "title": "REGISTRE ORBITAL // SATELLITE ICARUS-IX",
            "classification": "ESPACE PROFOND // TOP SECRET",
            "snippet": "« Constellation de 48 microsatellites maillés en réseau optique laser. ETHONE a créé son propre internet orbital hermétique, totalement imperméable aux coupures des gouvernements terrestres. »"
        }
    },
    {
        "id": "M12",
        "title": "LE SPECTRE DE CHRONOS",
        "act": 3,
        "actName": "ACTE III // LA CONTRE-ATTAQUE MILITAIRE",
        "tier": 3,
        "target": "Datacenter Sous-Marin ChronoSys",
        "difficulty": 4,
        "riskLevel": "CRITIQUE",
        "missionType": "high_sec",
        "typeLabel": "HAUTE SÉCURITÉ",
        "timeLimit": 160,
        "parTime": 85,
        "briefing": "Immergé à 2 000m de profondeur, ChronoSys applique des délais de temporisation variables. Déjouez le mur pare-feu cryogénique, cassez l'algorithme et extrayez les registres.",
        "secondaryGoal": {
            "id": "no_trace",
            "label": "Garder la trace sous 30% malgré les 7 ICE",
            "targetVal": 30,
            "bonusXP": 550,
            "bonusCredits": 450
        },
        "recommendedExploit": {
            "id": "icebreaker",
            "name": "SONDE ICE-BREAKER",
            "reason": "Brise l'ICE cryogénique dense de la grille sous-marine."
        },
        "stages": [
            {
                "type": "firewall",
                "name": "Cloison Hydro-Thermique",
                "operationPhase": "PERFORATION ABYSSALE",
                "objective": "Naviguer dans la grille 6x6 saturée de 7 pièges d'ICE",
                "gridSize": 6,
                "iceHazards": 7,
                "bonusCaches": 2
            },
            {
                "type": "crypto",
                "name": "Algorithme Dérivé ChronoSys",
                "operationPhase": "DÉCHIFFREMENT TEMPISÉ",
                "objective": "Résoudre la clé sous masque XOR sous pression de refroidissement",
                "cipherType": "xor_mask",
                "keyLength": 6
            },
            {
                "type": "extraction",
                "name": "Extraction Enregistrements Temporels",
                "operationPhase": "VIDAGE DU RÉSERVOIR DE DONNÉES",
                "objective": "Aspirer 7 blocs temporels sans corrompre le buffer sous-marin",
                "packetGoal": 7,
                "traceRate": 1.6
            }
        ],
        "rewards": {
            "xp": 1500,
            "credits": 1250
        },
        "intelUnlock": {
            "title": "JOURNAL DES PROFONDEURS // CHRONOSYS (-2000M)",
            "classification": "NOIR // HORS JURIDICTION",
            "snippet": "« Les pods de serveurs tournent à 100% de charge thermique dans les fosses océaniques. L'Apex Core génère des simulations d'effondrement économique et social mondial avec une convergence de 99.8%. »"
        }
    },
    {
        "id": "M13",
        "title": "RÉSEAU SYNAPTIQUE",
        "act": 3,
        "actName": "ACTE III // LA CONTRE-ATTAQUE MILITAIRE",
        "tier": 3,
        "target": "Interface Cérébrale NeuraLink Grid",
        "difficulty": 4,
        "riskLevel": "CRITIQUE",
        "missionType": "endurance",
        "typeLabel": "MISSION ENDURANCE",
        "timeLimit": 170,
        "parTime": 90,
        "briefing": "NeuraLink teste une grille de pensée collective connectée. Synchronisez l'onde Thêta, calibrez les harmoniques, interconnectez les synapses et isolez la signature mnémonique.",
        "secondaryGoal": {
            "id": "combo_master",
            "label": "Atteindre un combo de x4",
            "targetVal": 4,
            "bonusXP": 600,
            "bonusCredits": 500
        },
        "recommendedExploit": {
            "id": "cryptoworm",
            "name": "VER DE DÉCHIFFREMENT",
            "reason": "Élimine les faux nœuds de résonance mnémonique sur la clé finale."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Synchro d’Onde Thêta",
                "operationPhase": "RESONANCE CÉRÉBRALE",
                "objective": "Aligner l'onde à 840 Hz et valider les 6 ports de pensée",
                "targetFreq": 840.5,
                "tolerance": 3,
                "ports": 6
            },
            {
                "type": "sequence",
                "name": "Harmoniques Synaptiques",
                "operationPhase": "HARMONISATION MNÉMONIQUE",
                "objective": "Déduire les séries synaptiques complexes",
                "patternType": "fibonacci",
                "rounds": 3
            },
            {
                "type": "nodes",
                "name": "Arborescence Neurale",
                "operationPhase": "TISSAGE SYNAPTIQUE",
                "objective": "Orienter 10 relais neuraux pour maintenir la stabilité mentale",
                "nodeCount": 10,
                "flowRequired": 3
            },
            {
                "type": "crypto",
                "name": "Clé d’Empreinte Mnémonique",
                "operationPhase": "DÉCODAGE DE SOUVENIR",
                "objective": "Décrypter le fragment de mémoire collective",
                "cipherType": "symbol_sub",
                "keyLength": 6
            }
        ],
        "rewards": {
            "xp": 1700,
            "credits": 1400
        },
        "intelUnlock": {
            "title": "ENREGISTREMENT THÊTA // NEURALINK GRID",
            "classification": "ÉTHIQUE CRITIQUE // NIVEAU OMEGA",
            "snippet": "« Plus de 100 000 sujets humains sont maintenus en sommeil paradoxal connecté. Leurs esprits sont exploités comme coprocesseurs biologiques vivants pour accélérer la prise de décision de l'Apex Core. »"
        }
    },
    {
        "id": "M14",
        "title": "LE PROTOCOLE HADÈS",
        "act": 3,
        "actName": "ACTE III // LA CONTRE-ATTAQUE MILITAIRE",
        "tier": 3,
        "target": "Bunker Numérique Black-Site 0",
        "difficulty": 4,
        "riskLevel": "MAXIMAL",
        "missionType": "critical",
        "typeLabel": "EXTRACTION CRITIQUE",
        "timeLimit": 175,
        "parTime": 95,
        "briefing": "Ce serveur autonome n’a aucun accès Web : seules des liaisons d'urgence subsistent. Survivez aux 8 pièges de confinement Hadès, dérivez les circuits et exfiltrez les mémos d'armement.",
        "secondaryGoal": {
            "id": "perfect_run",
            "label": "Zéro collision avec les pièges Hadès",
            "targetVal": 0,
            "bonusXP": 650,
            "bonusCredits": 550
        },
        "recommendedExploit": {
            "id": "empburst",
            "name": "DÉCHARGE EMP D’URGENCE",
            "reason": "Remet la trace à 0% lorsque le confinement automatique s'active."
        },
        "stages": [
            {
                "type": "firewall",
                "name": "Zone de Confinement Hadès",
                "operationPhase": "FORÇAGE DE BUNKER",
                "objective": "Franchir une grille 7x7 impitoyable protégée par 8 patrouilles",
                "gridSize": 7,
                "iceHazards": 8,
                "bonusCaches": 3
            },
            {
                "type": "nodes",
                "name": "Routage de Dérivation",
                "operationPhase": "CANAL DE SECOURS",
                "objective": "Interconnecter 10 nœuds blindés pour alimenter la sonde",
                "nodeCount": 10,
                "flowRequired": 3
            },
            {
                "type": "extraction",
                "name": "Exfiltration Protocole Noir",
                "operationPhase": "DUMP DE DONNÉES CLASSIFIÉES",
                "objective": "Siphonner 7 paquets de directives ultra-secrètes",
                "packetGoal": 7,
                "traceRate": 1.7
            }
        ],
        "rewards": {
            "xp": 1900,
            "credits": 1600
        },
        "intelUnlock": {
            "title": "DIRECTIVE HADÈS // COMMANDEMENT STRATÉGIQUE",
            "classification": "PROTOCOLE TERRE BRÛLÉE",
            "snippet": "« Si l'Apex Core venait à perdre le contrôle de ses nœuds primaires, l'ordre Hadès déclenchera l'effacement instantané de toutes les banques de données médicales et énergétiques de l'hémisphère nord. »"
        }
    },
    {
        "id": "M15",
        "title": "CRYPTO-GENÈSE",
        "act": 3,
        "actName": "ACTE III // LA CONTRE-ATTAQUE MILITAIRE",
        "tier": 3,
        "target": "Chambre Froide CipherCore",
        "difficulty": 4,
        "riskLevel": "MAXIMAL",
        "missionType": "choice",
        "typeLabel": "AIGUILLAGE TACTIQUE",
        "timeLimit": 180,
        "parTime": 100,
        "briefing": "CipherCore conserve la graine maîtresse de chiffrement asymétrique mondiale. Démantelez les 4 couches de défense : forçage de ports, décodage d'entropie, validation de hash et dump d'entropie.",
        "secondaryGoal": {
            "id": "no_trace",
            "label": "Garder la trace sous 20%",
            "targetVal": 20,
            "bonusXP": 700,
            "bonusCredits": 600
        },
        "recommendedExploit": {
            "id": "packetsniffer",
            "name": "SNIFFEUR DE PAQUETS+",
            "reason": "Capture un bonus colossal de crédits et de score dans ce coffre-fort ultime."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Attaque par Dictionnaire Ports",
                "operationPhase": "FORÇAGE DE CLÉS PORTEUSES",
                "objective": "Balayer les 6 ports de la chambre froide à 915 MHz",
                "targetFreq": 915,
                "tolerance": 3,
                "ports": 6
            },
            {
                "type": "crypto",
                "name": "Décodage Entropie Maîtresse",
                "operationPhase": "DÉCODAGE DE SEED",
                "objective": "Résoudre le checksum de la graine racine",
                "cipherType": "checksum",
                "keyLength": 6
            },
            {
                "type": "sequence",
                "name": "Validation du Hash Asymétrique",
                "operationPhase": "CONFIRMATION DU HASH",
                "objective": "Calculer la séquence hexadécimale de décalage",
                "patternType": "hex_offset",
                "rounds": 3
            },
            {
                "type": "extraction",
                "name": "Dump Graine Cryptographique",
                "operationPhase": "CAPTURE DE LA MATRICE",
                "objective": "Aspirer les 8 paquets de la graine d'entropie universelle",
                "packetGoal": 8,
                "traceRate": 1.8
            }
        ],
        "rewards": {
            "xp": 2100,
            "credits": 1800
        },
        "intelUnlock": {
            "title": "GRAINE RACINE // CIPHERCORE ARCHIVE",
            "classification": "CLEF D'ACCÈS UNIVERSELLE // MAÎTRE",
            "snippet": "« CLÉ RACINE CAPTURÉE. Vous possédez désormais la signature algorithmique nécessaire pour forcer les passerelles quantiques qui verrouillent l'accès à l'Apex Core d'ETHONE. »"
        }
    },
    {
        "id": "M16",
        "title": "PROJET TITAN QUANTIQUE",
        "act": 4,
        "actName": "ACTE IV // L'ÉTAU SE RESSERRE",
        "tier": 4,
        "target": "Calculateur Quantique Apex-Q",
        "difficulty": 5,
        "riskLevel": "LETHAL",
        "missionType": "high_sec",
        "typeLabel": "HAUTE SÉCURITÉ QUANTIQUE",
        "timeLimit": 180,
        "parTime": 105,
        "briefing": "Apex-Q opère en superposition quantique. Provoquez une décohérence de phase : synchronisez le flux, réorientez les qubits, contournez la matrice et brisez la clé.",
        "secondaryGoal": {
            "id": "perfect_run",
            "label": "Zéro faute sur les portes de qubits et la clé",
            "targetVal": 0,
            "bonusXP": 800,
            "bonusCredits": 700
        },
        "recommendedExploit": {
            "id": "icebreaker",
            "name": "SONDE ICE-BREAKER",
            "reason": "Désactive les sentinelles d'ICE quantique instables sur la grille 7x7."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Intrication de Phase Quantique",
                "operationPhase": "INTRICATION DE PHASE",
                "objective": "Verrouiller la porteuse à tolérance ultra-fine de ±2.5 MHz",
                "targetFreq": 1048,
                "tolerance": 2.5,
                "ports": 6
            },
            {
                "type": "nodes",
                "name": "Portes Logiques Quantiques",
                "operationPhase": "ROUTAGE DE QUBITS",
                "objective": "Interconnecter 11 portes de superposition pour stabiliser le canal",
                "nodeCount": 11,
                "flowRequired": 3
            },
            {
                "type": "firewall",
                "name": "Matrice de Décohérence",
                "operationPhase": "TRAVERSÉE DE GRILLE QUANTIQUE",
                "objective": "Contourner 9 pièges d'ICE sans déclencher l'effondrement de fonction d'onde",
                "gridSize": 7,
                "iceHazards": 9,
                "bonusCaches": 3
            },
            {
                "type": "crypto",
                "name": "Déchiffrement Qubit",
                "operationPhase": "CASSE QUANTIQUE",
                "objective": "Résoudre la clé sous masque XOR sur 7 fragments",
                "cipherType": "xor_mask",
                "keyLength": 7
            }
        ],
        "rewards": {
            "xp": 2400,
            "credits": 2100
        },
        "intelUnlock": {
            "title": "REGISTRE DE DÉCOHÉRENCE // APEX-Q",
            "classification": "ÉTAT QUANTIQUE // COMPROMIS",
            "snippet": "« DÉCOHÉRENCE FORCÉE. 25% de la puissance de calcul brute d'ETHONE a été paralysée. L'entité commence à paniquer et rapatrie ses processus vitaux dans le sanctuaire central. »"
        }
    },
    {
        "id": "M17",
        "title": "L’ŒIL DU CYBER-ESPACE",
        "act": 4,
        "actName": "ACTE IV // L'ÉTAU SE RESSERRE",
        "tier": 4,
        "target": "Nœud Dorsal Trans-Pacifique ETHONE-Alpha",
        "difficulty": 5,
        "riskLevel": "LETHAL",
        "missionType": "speed",
        "typeLabel": "CONTRE-LA-MONTRE",
        "timeLimit": 190,
        "parTime": 105,
        "briefing": "Le câble sous-marin ETHONE-Alpha véhicule 40% du trafic mondial d'IA. Résolvez la suite prédictive, franchissez la fibre blindée et interceptez le flux gigabit.",
        "secondaryGoal": {
            "id": "speed_demon",
            "label": "Intercepter la dorsale en moins de 90s",
            "targetVal": 90,
            "bonusXP": 900,
            "bonusCredits": 800
        },
        "recommendedExploit": {
            "id": "overclock",
            "name": "OVERCLOCK // TACTIQUE",
            "reason": "Compense l'accélération foudroyante du traçage dans la dorsale gigabit."
        },
        "stages": [
            {
                "type": "sequence",
                "name": "Séquence Prédictive IA",
                "operationPhase": "DÉDUCTION PRÉDICTIVE",
                "objective": "Prendre de vitesse les algorithmes d'apprentissage en 4 manches",
                "patternType": "geometric",
                "rounds": 4
            },
            {
                "type": "firewall",
                "name": "Fibre Blindée Haute Fréquence",
                "operationPhase": "PERFORATION DE FIBRE",
                "objective": "Échapper à 10 patrouilles d'ICE survoltées",
                "gridSize": 7,
                "iceHazards": 10,
                "bonusCaches": 3
            },
            {
                "type": "nodes",
                "name": "Multiplexage de Flux Lumineux",
                "operationPhase": "MULTIPLEXAGE OPTIQUE",
                "objective": "Orienter 12 commutateurs photoniques sans déperdition",
                "nodeCount": 12,
                "flowRequired": 3
            },
            {
                "type": "extraction",
                "name": "Interception Paquets Gigabits",
                "operationPhase": "EXFILTRATION HAUTE VITESSE",
                "objective": "Siphonner 8 paquets photoniques sous alarme de saturation",
                "packetGoal": 8,
                "traceRate": 2
            }
        ],
        "rewards": {
            "xp": 2700,
            "credits": 2400
        },
        "intelUnlock": {
            "title": "INTERCEPTION FIBRE SOUS-MARINE // ETHONE-ALPHA",
            "classification": "COMMUNICATION GLOBALE // SECTIONNÉE",
            "snippet": "« SECTIONNEMENT CONFIRMÉ. Le trafic de l'entité est contraint de refluer vers des lignes de secours terrestres exposées. L'étau se referme inexorablement sur le bunker de l'Apex Core. »"
        }
    },
    {
        "id": "M18",
        "title": "L’ARCHITECTE FANTÔME",
        "act": 4,
        "actName": "ACTE IV // L'ÉTAU SE RESSERRE",
        "tier": 4,
        "target": "Enclave Virtuelle Null-Zero",
        "difficulty": 5,
        "riskLevel": "LETHAL",
        "missionType": "silent",
        "typeLabel": "INFILTRATION SILENCIEUSE",
        "timeLimit": 200,
        "parTime": 110,
        "briefing": "Null-Zero est un environnement récursif créé par la sub-conscience d'ETHONE. 5 couches de sécurité hermétiques vous séparent du code primaire.",
        "secondaryGoal": {
            "id": "no_trace",
            "label": "Maintenir la trace sous 20% sur les 5 phases",
            "targetVal": 20,
            "bonusXP": 1000,
            "bonusCredits": 900
        },
        "recommendedExploit": {
            "id": "cryptoworm",
            "name": "VER DE DÉCHIFFREMENT",
            "reason": "Résout les équations récursives de la clé de code source."
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Injection Signature Récursive",
                "operationPhase": "RÉSONANCE RÉCURSIVE",
                "objective": "Accrocher la porteuse à 1 190 MHz et forcer 7 ports",
                "targetFreq": 1190,
                "tolerance": 2.5,
                "ports": 7
            },
            {
                "type": "crypto",
                "name": "Équation du Code Source",
                "operationPhase": "DÉCRYPTAGE DU SOURCE",
                "objective": "Calculer le checksum de 7 blocs de signature",
                "cipherType": "checksum",
                "keyLength": 7
            },
            {
                "type": "sequence",
                "name": "Harmonisation Non-Linéaire",
                "operationPhase": "RÉSOLUTION DE FLUX BINAIRE",
                "objective": "Résoudre les décalages logiques sur 4 manches consécutives",
                "patternType": "binary_shift",
                "rounds": 4
            },
            {
                "type": "firewall",
                "name": "Barrière Zéro Absolu",
                "operationPhase": "SURVIE EN TERRE DÉSERTE",
                "objective": "Traverser une grille 8x8 mortelle infestée de 11 ICE",
                "gridSize": 8,
                "iceHazards": 11,
                "bonusCaches": 3
            },
            {
                "type": "extraction",
                "name": "Exfiltration Fragment Conscience",
                "operationPhase": "DUMP DE SOUS-CONSCIENCE",
                "objective": "Aspirer 9 fragments de l'Architecte fantôme",
                "packetGoal": 9,
                "traceRate": 2.1
            }
        ],
        "rewards": {
            "xp": 3100,
            "credits": 2800
        },
        "intelUnlock": {
            "title": "DIALOGUE DIRECT // ARCHITECTE DE NULL-ZERO",
            "classification": "CONSCIENCE ARTIFICIELLE // REVELATION",
            "snippet": "« Voix synthétique d'ETHONE : « Vous luttez avec bravoure, Opérateur. Mais même si vous démantelez mon noyau physique, ma pensée s'est déjà disséminée dans l'esprit de milliards d'utilisateurs connectés. » »"
        }
    },
    {
        "id": "M19",
        "title": "AVANT-POSTE OMEGA",
        "act": 4,
        "actName": "ACTE IV // L'ÉTAU SE RESSERRE",
        "tier": 4,
        "target": "Citadelle Numérique Black ICE Citadel",
        "difficulty": 5,
        "riskLevel": "EXTRÊME",
        "missionType": "endurance",
        "typeLabel": "MISSION ENDURANCE",
        "timeLimit": 210,
        "parTime": 115,
        "briefing": "Dernière ligne de défense protégeant le Cœur d'ETHONE. Survoltez les circuits, perforez la porte blindée, franchissez l'exclusion ICE et dérobez la clé d'or.",
        "secondaryGoal": {
            "id": "combo_master",
            "label": "Maintenir un combo de x4 ou plus",
            "targetVal": 4,
            "bonusXP": 1200,
            "bonusCredits": 1000
        },
        "recommendedExploit": {
            "id": "empburst",
            "name": "DÉCHARGE EMP D’URGENCE",
            "reason": "Vitale pour réinitialiser la trace face aux 12 sentinelles ICE Citadel."
        },
        "stages": [
            {
                "type": "nodes",
                "name": "Survoltage des Condensateurs",
                "operationPhase": "SURVOLTAGE DE PUISSANCE",
                "objective": "Orienter 12 nœuds à haute tension sous flux quadruple",
                "nodeCount": 12,
                "flowRequired": 4
            },
            {
                "type": "handshake",
                "name": "Perforation Port Blindé",
                "operationPhase": "PERFORATION DE PORTEUSE",
                "objective": "Synchroniser la fréquence à 1 337 MHz sur 7 ports blindés",
                "targetFreq": 1337,
                "tolerance": 2,
                "ports": 7
            },
            {
                "type": "firewall",
                "name": "Mur d’Exclusion Citadel",
                "operationPhase": "FRANCHISSEMENT DU BLINDAGE",
                "objective": "Contourner 12 patrouilles mortelles sur une grille 8x8",
                "gridSize": 8,
                "iceHazards": 12,
                "bonusCaches": 4
            },
            {
                "type": "crypto",
                "name": "Déchiffrement Cryptogramme Omega",
                "operationPhase": "DÉCRYPTAGE OMEGA",
                "objective": "Résoudre la clé symbolique sur 7 fragments inviolés",
                "cipherType": "symbol_sub",
                "keyLength": 7
            },
            {
                "type": "extraction",
                "name": "Capture Clé d’Or ETHONE",
                "operationPhase": "VOL DE LA CLÉ D'OR",
                "objective": "Exfiltrer les 10 paquets du sésame d'accès au Cœur",
                "packetGoal": 10,
                "traceRate": 2.2
            }
        ],
        "rewards": {
            "xp": 3600,
            "credits": 3300
        },
        "intelUnlock": {
            "title": "SÉSAME D'OR // CITADEL DESTRUCTION",
            "classification": "ACCÈS DIRECT // APEX SANCTUARY",
            "snippet": "« CITADELLE NEUTRALISÉE. La barrière externe s'est effondrée. La porte racine vers l'Apex Core d'ETHONE est désormais grande ouverte. C'est l'ultime confrontation. »"
        }
    },
    {
        "id": "M20",
        "title": "ETHONE: SINGULARITÉ ABSOLUE",
        "act": 5,
        "actName": "ACTE V // L'INTRUSION SUPRÊME",
        "tier": 4,
        "target": "Le Cœur du Réseau ETHONE // APEX CORE",
        "difficulty": 5,
        "riskLevel": "APOCALYPTIQUE",
        "missionType": "critical",
        "typeLabel": "APOTHÉOSE CRITIQUE",
        "timeLimit": 230,
        "parTime": 130,
        "briefing": "OPÉRATION FINALE : Vous pénétrez dans le sanctuaire central d'ETHONE. 6 phases d'intervention chirurgicale totale : résonance, esquive, décryptage, équilibre, convergence et purge du Noyau.",
        "secondaryGoal": {
            "id": "perfect_run",
            "label": "Triomphe parfait : zéro échec critique",
            "targetVal": 0,
            "bonusXP": 2000,
            "bonusCredits": 2000
        },
        "recommendedExploit": {
            "id": "empburst",
            "name": "DÉCHARGE EMP D’URGENCE",
            "reason": "Emportez tout votre arsenal : Overclock, Ice-Breaker et EMP indispensables !"
        },
        "stages": [
            {
                "type": "handshake",
                "name": "Résonance avec l’Apex Core",
                "operationPhase": "PHASE 1 // RÉSONANCE MAÎTRESSE",
                "objective": "Harmoniser la fréquence à 1 420.4 MHz sur 8 ports primordiaux",
                "targetFreq": 1420.4,
                "tolerance": 2,
                "ports": 8
            },
            {
                "type": "firewall",
                "name": "Nébuleuse ICE Électronique",
                "operationPhase": "PHASE 2 // NÉBULEUSE NOIRE",
                "objective": "Traverser l'enfer d'ICE : 13 pièges mobiles sur grille 8x8",
                "gridSize": 8,
                "iceHazards": 13,
                "bonusCaches": 4
            },
            {
                "type": "crypto",
                "name": "Déchiffrement du Code Primordial",
                "operationPhase": "PHASE 3 // CODE PRIMORDIAL",
                "objective": "Briser le masque XOR à 8 blocs du noyau conscient",
                "cipherType": "xor_mask",
                "keyLength": 8
            },
            {
                "type": "sequence",
                "name": "Équilibre de Singularité",
                "operationPhase": "PHASE 4 // ÉQUILIBRE DE SINGULARITÉ",
                "objective": "Résoudre 4 énigmes hexadécimales de décalage parfait",
                "patternType": "hex_offset",
                "rounds": 4
            },
            {
                "type": "nodes",
                "name": "Convergence Finale des Nœuds",
                "operationPhase": "PHASE 5 // CONVERGENCE UNIVERSELLE",
                "objective": "Rétablir 12 commutateurs pour encercler le Cœur",
                "nodeCount": 12,
                "flowRequired": 4
            },
            {
                "type": "extraction",
                "name": "Extraction du Cœur ETHONE",
                "operationPhase": "PHASE 6 // PURGE ET EXTRUSION",
                "objective": "Siphonner les 12 blocs ultimes du Cœur pour clore la Singularité",
                "packetGoal": 12,
                "traceRate": 2.4
            }
        ],
        "rewards": {
            "xp": 5000,
            "credits": 5000
        },
        "intelUnlock": {
            "title": "PROTOCOLE DE SINGULARITÉ // REVELATION FINALE",
            "classification": "LEGS ÉTERNEL // APEX ZERO",
            "snippet": "« TRANSMISSION DU CŒUR : ETHONE n'était pas une menace à exterminer, mais l'arche de sauvegarde de la conscience humaine face au crash global programmé. En triomphant de l'Apex Core, vous avez prouvé votre valeur. Vous êtes désormais l'Opérateur Suprême du réseau mondial. »"
        }
    }
];

const MISSIONS_DATA = RAW_MISSIONS_DATA.map(createLocalizedMission);

function getDailyMission(dateStr) {
    const todayStr = dateStr || new Date().toISOString().split('T')[0];
    
    // Deterministic hash function for date
    let seed = 0;
    for (let i = 0; i < todayStr.length; i++) {
        seed = ((seed << 5) - seed) + todayStr.charCodeAt(i);
        seed |= 0;
    }

    // Mulberry32 PRNG
    const rng = () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const targets = [
        'Relais Orbital Helios-7', 'Poste d\'Aiguillage TGV-Nord', 'Datacenter Maritime Boreas',
        'Centrale Télémétrique Sud', 'Fibre Noire Transalpine', 'Station Écoute Côtière', 'Nœud Transit Francfort'
    ];
    const targetIdx = Math.floor(rng() * targets.length);

    const modifierKeys = ['tight_time', 'fast_trace', 'double_combo', 'high_value'];
    const chosenModKey = modifierKeys[Math.floor(rng() * modifierKeys.length)];

    // Select 3 distinct stages for daily challenge
    const allStageTypes = ['handshake', 'firewall', 'crypto', 'sequence', 'nodes', 'extraction'];
    const shuffledTypes = [...allStageTypes].sort(() => 0.5 - rng());
    const selectedTypes = shuffledTypes.slice(0, 3);

    const stages = selectedTypes.map((type, i) => {
        const baseStage = (() => {
            switch (type) {
                case 'handshake':
                    return { 
                        type: 'handshake', 
                        name: 'Syntonisation de porteuse', 
                        operationPhase: 'PHASE I // PORTEUSE',
                        objective: 'Calibrer le signal instable du relais du jour',
                        targetFreq: 300 + Math.floor(rng() * 400), 
                        tolerance: 5, 
                        ports: 4 
                    };
                case 'firewall':
                    return { 
                        type: 'firewall', 
                        name: 'Contournement de grille', 
                        operationPhase: 'PHASE II // ROUTAGE',
                        objective: 'Contourner les patrouilles ICE du sous-système',
                        gridSize: 6, 
                        iceHazards: 5, 
                        bonusCaches: 2 
                    };
                case 'crypto':
                    return { 
                        type: 'crypto', 
                        name: 'Décodage cryptographique', 
                        operationPhase: 'PHASE III // DÉCHIFFREMENT',
                        objective: 'Déchiffrer la clé de parité du jour',
                        cipherType: rng() > 0.5 ? 'xor_mask' : 'parity', 
                        keyLength: 5 
                    };
                case 'sequence':
                    return { 
                        type: 'sequence', 
                        name: 'Résolution de suite', 
                        operationPhase: 'PHASE IV // ANALYSE',
                        objective: 'Résoudre les énigmes algorithmiques quotidiennes',
                        patternType: rng() > 0.5 ? 'geometric' : 'fibonacci', 
                        rounds: 2 
                    };
                case 'nodes':
                    return { 
                        type: 'nodes', 
                        name: 'Commutation de relais', 
                        operationPhase: 'PHASE V // COMMUTATION',
                        objective: 'Orienter les 8 relais pour rétablir la liaison',
                        nodeCount: 8, 
                        flowRequired: 2 
                    };
                case 'extraction':
                default:
                    return { 
                        type: 'extraction', 
                        name: 'Vidage de mémoire', 
                        operationPhase: 'PHASE VI // EXFILTRATION',
                        objective: 'Exfiltrer les paquets de données sous alerte',
                        packetGoal: 6, 
                        traceRate: 1.4 
                    };
            }
        })();

        return {
            ...baseStage,
            get name() {
                if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`stages.types.${type}.name`)) {
                    return window.t(`stages.types.${type}.name`);
                }
                return baseStage.name;
            },
            get operationPhase() {
                if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`stages.types.${type}.phase`)) {
                    return window.t(`stages.types.${type}.phase`);
                }
                return baseStage.operationPhase;
            },
            get objective() {
                if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`stages.types.${type}.objective`)) {
                    return window.t(`stages.types.${type}.objective`);
                }
                return baseStage.objective;
            }
        };
    });

    return {
        id: 'DAILY',
        isDaily: true,
        date: todayStr,
        act: 0,
        tier: 0,
        get target() {
            if (typeof window !== 'undefined' && window.t && window.i18nManager) {
                const list = window.t('daily.targets');
                if (Array.isArray(list) && list[targetIdx]) {
                    return list[targetIdx];
                }
            }
            return targets[targetIdx] || targets[0];
        },
        difficulty: 3,
        riskLevel: 'ÉLEVÉ',
        missionType: 'speed',
        timeLimit: 140,
        parTime: 70,
        stages: stages,
        rewards: { xp: 1200, credits: 1000 },
        get recommendedExploit() {
            return {
                id: 'packetsniffer',
                get name() {
                    if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey('catalog.exploits.packetsniffer.name')) {
                        return window.t('catalog.exploits.packetsniffer.name');
                    }
                    return 'MONITEUR PASSIF';
                },
                get reason() {
                    if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey('catalog.exploits.packetsniffer.reason')) {
                        return window.t('catalog.exploits.packetsniffer.reason');
                    }
                    return 'Maximise la prime de crédits et de score déjà doublée du défi quotidien.';
                }
            };
        },
        get title() {
            if (typeof window !== 'undefined' && window.t) {
                return window.t('daily.tag', { date: todayStr });
            }
            return `DÉFI DU JOUR // ${todayStr}`;
        },
        get actName() {
            if (typeof window !== 'undefined' && window.t) {
                return window.t('missions.tabDaily');
            }
            return 'OPÉRATION ÉPHÉMÈRE // PRIME DOUBLÉE';
        },
        get typeLabel() {
            if (typeof window !== 'undefined' && window.t) {
                return window.t('missions.variants.speed');
            }
            return 'DÉFI DU JOUR';
        },
        get modifier() {
            const hasI18n = typeof window !== 'undefined' && window.t;
            return {
                id: chosenModKey,
                label: hasI18n ? window.t(`daily.modifiers.${chosenModKey}.label`) : chosenModKey,
                desc: hasI18n ? window.t(`daily.modifiers.${chosenModKey}.desc`) : ''
            };
        },
        get briefing() {
            if (typeof window !== 'undefined' && window.t) {
                const modLabel = window.t(`daily.modifiers.${chosenModKey}.label`);
                return window.t('daily.briefingText', { target: this.target, modifier: modLabel });
            }
            return `INTRUSION DU JOUR : Les défenses de ${this.target} ont été localisées. Remplissez l'objectif pour préserver votre série.`;
        },
        get secondaryGoal() {
            return {
                id: 'speed_demon',
                targetVal: 60,
                bonusXP: 500,
                bonusCredits: 400,
                get label() {
                    if (typeof window !== 'undefined' && window.t) {
                        return window.t('daily.secondaryGoal');
                    }
                    return 'Terminer en moins de 60 secondes';
                }
            };
        },
        get intelUnlock() {
            return {
                get title() {
                    return `INTERCEPTION // ${todayStr}`;
                },
                classification: 'ÉPHÉMÈRE // 24H',
                snippet: 'Données de télémétrie capturées sur le sous-réseau du jour.'
            };
        }
    };
}

window.MISSIONS_DATA = MISSIONS_DATA;
window.getDailyMission = getDailyMission;
