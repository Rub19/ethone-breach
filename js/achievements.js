/**
 * ETHONE: BREACH - Achievements System V7
 * Fully internationalized operator commendation tracking.
 */
const ACHIEVEMENTS_DATA = [
    {
        id: 'first_breach',
        icon: '⚡',
        xpReward: 150,
        get title() { return window.t ? window.t('achievementsList.first_breach.title') : 'Premier accès'; },
        get desc() { return window.t ? window.t('achievementsList.first_breach.desc') : 'Boucler une première incursion avec succès.'; }
    },
    {
        id: 'script_kiddie',
        icon: '🔰',
        xpReward: 300,
        get title() { return window.t ? window.t('achievementsList.script_kiddie.title') : 'Technicien qualifié'; },
        get desc() { return window.t ? window.t('achievementsList.script_kiddie.desc') : 'Atteindre le niveau d\'accréditation 5.'; }
    },
    {
        id: 'elite_operator',
        icon: '🏆',
        xpReward: 600,
        get title() { return window.t ? window.t('achievementsList.elite_operator.title') : 'Auditeur principal'; },
        get desc() { return window.t ? window.t('achievementsList.elite_operator.desc') : 'Atteindre le niveau d\'accréditation 10.'; }
    },
    {
        id: 'singularity',
        icon: '🌌',
        xpReward: 2000,
        get title() { return window.t ? window.t('achievementsList.singularity.title') : 'Dossier ETHONE clos'; },
        get desc() { return window.t ? window.t('achievementsList.singularity.desc') : 'Pénétrer le noyau central lors de l\'opération 20.'; }
    },
    {
        id: 'flawless_ghost',
        icon: '👻',
        xpReward: 400,
        get title() { return window.t ? window.t('achievementsList.flawless_ghost.title') : 'Parcours sans faute'; },
        get desc() { return window.t ? window.t('achievementsList.flawless_ghost.desc') : 'Obtenir une première mention de Rang S.'; }
    },
    {
        id: 'master_ranks',
        icon: '⭐',
        xpReward: 800,
        get title() { return window.t ? window.t('achievementsList.master_ranks.title') : 'Régularité confirmée'; },
        get desc() { return window.t ? window.t('achievementsList.master_ranks.desc') : 'Cumuler 5 opérations validées au Rang S.'; }
    },
    {
        id: 'signal_locked',
        icon: '📡',
        xpReward: 250,
        get title() { return window.t ? window.t('achievementsList.signal_locked.title') : 'Alignement net'; },
        get desc() { return window.t ? window.t('achievementsList.signal_locked.desc') : 'Réussir 5 syntonisations de fréquence sans reprise.'; }
    },
    {
        id: 'firewall_ghost',
        icon: '🛡️',
        xpReward: 250,
        get title() { return window.t ? window.t('achievementsList.firewall_ghost.title') : 'Passe-muraille'; },
        get desc() { return window.t ? window.t('achievementsList.firewall_ghost.desc') : 'Franchir 5 grilles sans alerter de sentinelle ICE.'; }
    },
    {
        id: 'cryptanalyst',
        icon: '🔐',
        xpReward: 250,
        get title() { return window.t ? window.t('achievementsList.cryptanalyst.title') : 'Logique froide'; },
        get desc() { return window.t ? window.t('achievementsList.cryptanalyst.desc') : 'Résoudre 5 matrices cryptographiques sans erreur de clé.'; }
    },
    {
        id: 'logic_master',
        icon: '🧠',
        xpReward: 250,
        get title() { return window.t ? window.t('achievementsList.logic_master.title') : 'Déduction immédiate'; },
        get desc() { return window.t ? window.t('achievementsList.logic_master.desc') : 'Compléter 5 séries logiques au premier essai.'; }
    },
    {
        id: 'network_weaver',
        icon: '🕸️',
        xpReward: 250,
        get title() { return window.t ? window.t('achievementsList.network_weaver.title') : 'Maître des flux'; },
        get desc() { return window.t ? window.t('achievementsList.network_weaver.desc') : 'Rétablir 5 circuits de commutation réseau.'; }
    },
    {
        id: 'data_hoarder',
        icon: '💾',
        xpReward: 250,
        get title() { return window.t ? window.t('achievementsList.data_hoarder.title') : 'Vidage propre'; },
        get desc() { return window.t ? window.t('achievementsList.data_hoarder.desc') : 'Réussir 5 transferts de flux dans le tempo idéal.'; }
    },
    {
        id: 'combo_streak',
        icon: '🔥',
        xpReward: 350,
        get title() { return window.t ? window.t('achievementsList.combo_streak.title') : 'Cadence soutenue'; },
        get desc() { return window.t ? window.t('achievementsList.combo_streak.desc') : 'Maintenir un multiplicateur de combo de x4 ou plus.'; }
    },
    {
        id: 'cyber_wealth',
        icon: '💰',
        xpReward: 500,
        get title() { return window.t ? window.t('achievementsList.cyber_wealth.title') : 'Fonds de roulement'; },
        get desc() { return window.t ? window.t('achievementsList.cyber_wealth.desc') : 'Accumuler un solde de 3 000 crédits.'; }
    },
    {
        id: 'arsenal_master',
        icon: '💉',
        xpReward: 300,
        get title() { return window.t ? window.t('achievementsList.arsenal_master.title') : 'Usage raisonné'; },
        get desc() { return window.t ? window.t('achievementsList.arsenal_master.desc') : 'Employer 5 outils techniques issus de la réserve.'; }
    },
    {
        id: 'first_s_plus',
        icon: '💎',
        xpReward: 500,
        get title() { return window.t ? window.t('achievementsList.first_s_plus.title') : 'Perfection chirurgicale'; },
        get desc() { return window.t ? window.t('achievementsList.first_s_plus.desc') : 'Obtenir un Rang S+ sur une opération.'; }
    },
    {
        id: 'master_s_plus',
        icon: '👑',
        xpReward: 1200,
        get title() { return window.t ? window.t('achievementsList.master_s_plus.title') : 'Excellence totale'; },
        get desc() { return window.t ? window.t('achievementsList.master_s_plus.desc') : 'Valider 5 opérations distinctes avec la mention S+.'; }
    },
    {
        id: 'daily_streak_3',
        icon: '📅',
        xpReward: 600,
        get title() { return window.t ? window.t('achievementsList.daily_streak_3.title') : 'Discipline quotidienne'; },
        get desc() { return window.t ? window.t('achievementsList.daily_streak_3.desc') : 'Maintenir une série de 3 défis quotidiens consécutifs.'; }
    },
    {
        id: 'endless_depth_10',
        icon: '🌀',
        xpReward: 1000,
        get title() { return window.t ? window.t('achievementsList.endless_depth_10.title') : 'Plongée profonde'; },
        get desc() { return window.t ? window.t('achievementsList.endless_depth_10.desc') : 'Atteindre la strate 10 en exploration résiduelle.'; }
    },
    {
        id: 'perfectionist',
        icon: '🎯',
        xpReward: 500,
        get title() { return window.t ? window.t('achievementsList.perfectionist.title') : 'Zéro déchet'; },
        get desc() { return window.t ? window.t('achievementsList.perfectionist.desc') : 'Boucler une incursion complète avec 100% de précision.'; }
    },
    {
        id: 'score_attack_hero',
        icon: '🏅',
        xpReward: 750,
        get title() { return window.t ? window.t('achievementsList.score_attack_hero.title') : 'Adresse pure'; },
        get desc() { return window.t ? window.t('achievementsList.score_attack_hero.desc') : 'Dépasser 15 000 points en mode Score Attack.'; }
    }
];

class AchievementManager {
    constructor() {
        this.achievements = ACHIEVEMENTS_DATA;
    }

    checkAll() {
        const stats = window.storageManager.data.stats;
        const profile = window.storageManager.data.profile;

        if (stats.missionsCompleted >= 1) this.unlock('first_breach');
        if (profile.level >= 5) this.unlock('script_kiddie');
        if (profile.level >= 10) this.unlock('elite_operator');
        if (window.storageManager.data.completedMissions['M20']) this.unlock('singularity');
        if (stats.sRankCount >= 1) this.unlock('flawless_ghost');
        if (stats.sRankCount >= 5) this.unlock('master_ranks');
        if ((stats.sPlusRankCount || 0) >= 1) this.unlock('first_s_plus');
        if ((stats.sPlusRankCount || 0) >= 5) this.unlock('master_s_plus');
        if ((stats.dailyStreak || 0) >= 3) this.unlock('daily_streak_3');
        if ((stats.endlessBestDepth || 0) >= 10) this.unlock('endless_depth_10');
        if ((stats.perfectMissionsCount || 0) >= 1) this.unlock('perfectionist');
        if ((stats.scoreAttackBestScore || 0) >= 15000) this.unlock('score_attack_hero');
        if (stats.highestCombo >= 4) this.unlock('combo_streak');
        if (profile.credits >= 3000) this.unlock('cyber_wealth');
        if (stats.exploitsUsed >= 5) this.unlock('arsenal_master');
        if (stats.miniGamesSolved >= 10) this.unlock('logic_master');
    }

    unlock(achId) {
        const ach = this.achievements.find(a => a.id === achId);
        if (!ach) return;

        if (window.storageManager.unlockAchievement(achId)) {
            if (ach.xpReward) {
                window.storageManager.addXP(ach.xpReward);
            }
            this.showNotification(ach);
            if (window.soundEngine) {
                window.soundEngine.playSuccess();
            }
        }
    }

    showNotification(ach) {
        const container = document.getElementById('achievement-toast-container');
        if (!container) return;

        const t = (k, p) => window.t ? window.t(k, p) : k;
        const toast = document.createElement('div');
        toast.className = 'achievement-toast';
        toast.innerHTML = `
            <div class="ach-icon">${ach.icon}</div>
            <div class="ach-info">
                <div class="ach-label">${t('achievements.toastTitle')}</div>
                <div class="ach-title">${ach.title}</div>
                <div class="ach-desc">${ach.desc} (+${ach.xpReward} ${t('common.xp')})</div>
            </div>
        `;
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 500);
        }, 4000);
    }

    renderList() {
        const container = document.getElementById('achievements-grid');
        if (!container) return;

        const t = (k, p) => window.t ? window.t(k, p) : k;
        const unlocked = window.storageManager.data.achievements || [];

        container.innerHTML = this.achievements.map(ach => {
            const isUnlocked = unlocked.includes(ach.id);
            return `
                <div class="achievement-card ${isUnlocked ? 'unlocked' : 'locked'}">
                    <div class="card-icon">${ach.icon}</div>
                    <div class="card-body">
                        <div class="card-header">
                            <span class="card-title">${ach.title}</span>
                            <span class="card-status">${isUnlocked ? t('achievements.statusUnlocked') : t('achievements.statusLocked')}</span>
                        </div>
                        <div class="card-desc">${ach.desc}</div>
                        <div class="card-reward">+${ach.xpReward} ${t('common.xp')}</div>
                    </div>
                </div>
            `;
        }).join('');
    }
}

window.achievementManager = new AchievementManager();
