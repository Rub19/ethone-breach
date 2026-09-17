/**
 * ETHONE: BREACH - Core Game Loop & Orchestrator V7
 * Controls navigation, mission lifecycle, mastery loop (S+), Endless Breach, Daily Breach, HUD, and i18n.
 */
class GameManager {
    constructor() {
        this.currentMission = null;
        this.currentStageIndex = 0;
        this.activeMiniGame = null;
        this.timer = 0;
        this.timerInterval = null;
        this.traceLevel = 0;
        this.missionScore = 0;
        this.combo = 1;
        this.highestMissionCombo = 1;
        this.timeElapsed = 0;
        this.snifferActive = false;
        this.currentScreen = 'screen-menu';
        this.globalKeyHandler = null;

        // Infiltration & Campaign State
        this.missionMode = 'normal'; // 'normal' | 'score_attack'
        this.isScoreAttack = false;
        this.isEndless = false;
        this.endlessDepth = 1;
        this.endlessScore = 0;
        this.endlessMultiplier = 1.0;
        this.successfulActions = 0;
        this.mistakesCount = 0;
        this.exploitsUsedInMission = 0;
    }

    init() {
        if (window.i18nManager) {
            window.i18nManager.init();
            window.i18nManager.onLocaleChange(() => this.onLocaleChanged());
        }

        window.storageManager.applyTheme();
        this.bindGlobalEvents();
        this.updateHud();
        this.renderMainMenu();
        this.showScreen('screen-menu');
        window.achievementManager.checkAll();
    }

    onLocaleChanged() {
        this.updateHud();
        const langBtn = document.getElementById('btn-toggle-lang');
        if (langBtn) {
            langBtn.textContent = window.i18nManager.currentLocale.toUpperCase();
        }

        if (this.currentScreen === 'screen-hacking') {
            this.updateIngameHud();
            this.updateTraceHud();
            this.renderTacticalPipeline();
            if (window.shopManager) window.shopManager.updateInventoryHud();
        }

        // Re-render whichever screen is currently active
        if (this.currentScreen === 'screen-menu') {
            this.renderMainMenu();
        } else if (this.currentScreen === 'screen-missions') {
            const activeTab = document.querySelector('.tier-tab.active');
            const tier = activeTab ? parseInt(activeTab.getAttribute('data-tier')) : 1;
            this.renderMissionsList(tier);
        } else if (this.currentScreen === 'screen-briefing') {
            if (this.currentMission) {
                if (this.currentMission.isDaily) this.openDailyChallenge();
                else this.openBriefing(this.currentMission.id);
            }
        } else if (this.currentScreen === 'screen-shop') {
            window.shopManager.renderShop();
        } else if (this.currentScreen === 'screen-stats') {
            this.renderStats();
        } else if (this.currentScreen === 'screen-achievements') {
            window.achievementManager.renderList();
        } else if (this.currentScreen === 'screen-endless') {
            this.renderEndlessDashboard();
        }
    }

    toggleLanguage() {
        if (!window.i18nManager) return;
        const current = window.i18nManager.currentLocale;
        const next = current === 'fr' ? 'en' : 'fr';
        window.i18nManager.setLocale(next);
        if (window.soundEngine) window.soundEngine.playSelect();
    }

    showScreen(screenId) {
        if (this.currentScreen === 'screen-hacking' && screenId !== 'screen-hacking') {
            this.cleanupInfiltration();
        }

        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const target = document.getElementById(screenId);
        if (target) {
            target.classList.add('active');
            this.currentScreen = screenId;
        }

        if (screenId === 'screen-menu') {
            this.renderMainMenu();
        } else if (screenId === 'screen-missions') {
            this.renderMissionsList(1);
        } else if (screenId === 'screen-shop') {
            window.shopManager.renderShop();
        } else if (screenId === 'screen-achievements') {
            window.achievementManager.renderList();
        } else if (screenId === 'screen-stats') {
            this.renderStats();
        } else if (screenId === 'screen-endless') {
            this.renderEndlessDashboard();
        }

        this.updateHud();
        if (window.soundEngine) window.soundEngine.playClick();
    }

    updateHud() {
        const profile = window.storageManager.data.profile || {};
        const safeNum = (v, fallback = 0) => (typeof v === 'number' && !isNaN(v) && isFinite(v)) ? v : fallback;

        const level = safeNum(profile.level, 1);
        const credits = safeNum(profile.credits, 500);
        const xp = safeNum(profile.xp, 0);
        const xpNeeded = safeNum(profile.xpNeeded, 1000);

        const formatNum = (n) => window.i18nManager ? window.i18nManager.formatNumber(n) : String(n);

        const ratingText = (window.t && profile.ratingKey) ? window.t('ranks.serviceRatings.' + profile.ratingKey) : (profile.rating || 'INITIATE');
        const activeTitleObj = (window.TITLES_CATALOG || []).find(t => t.id === profile.activeTitle);
        const titleText = activeTitleObj ? activeTitleObj.name : (profile.activeTitle || 'OPERATOR');

        document.querySelectorAll('.hud-level-val').forEach(el => el.textContent = level);
        document.querySelectorAll('.hud-credits-val').forEach(el => el.textContent = formatNum(credits));
        document.querySelectorAll('.hud-handle-val').forEach(el => el.textContent = profile.handle || 'OPERATOR');
        document.querySelectorAll('.hud-rating-val').forEach(el => el.textContent = ratingText);
        document.querySelectorAll('.hud-title-val').forEach(el => el.textContent = titleText);

        const langBtn = document.getElementById('btn-toggle-lang');
        if (langBtn && window.i18nManager) {
            langBtn.textContent = window.i18nManager.currentLocale.toUpperCase();
        }

        const xpBar = document.getElementById('hud-xp-fill');
        if (xpBar) {
            const pct = Math.min(100, Math.floor((xp / xpNeeded) * 100));
            xpBar.style.width = `${pct}%`;
        }
    }

    renderMainMenu() {
        this.renderPrimaryCta();
        this.renderDailyBanner();
        if (window.i18nManager) {
            window.i18nManager.translateDocument();
        }
    }

    renderPrimaryCta() {
        const container = document.getElementById('menu-primary-cta-slot');
        if (!container) return;

        const t = (k, p) => window.t ? window.t(k, p) : k;
        const unlocked = window.storageManager.data.unlockedMissions || ['M01'];
        const completed = window.storageManager.data.completedMissions || {};
        const allMissions = window.MISSIONS_DATA || [];

        // Find the first unlocked mission that is not yet completed
        let targetMission = null;
        let isResume = false;

        for (const mId of unlocked) {
            if (!completed[mId]) {
                targetMission = allMissions.find(m => m.id === mId);
                if (targetMission) break;
            }
        }

        // If all unlocked are completed, find highest unlocked
        if (!targetMission) {
            const lastUnlockedId = unlocked[unlocked.length - 1] || 'M01';
            targetMission = allMissions.find(m => m.id === lastUnlockedId) || allMissions[0];
            isResume = true;
        }

        if (!targetMission) {
            container.innerHTML = '';
            return;
        }

        const isAllDone = Object.keys(completed).length >= (allMissions.length || 20);
        const bestResult = completed[targetMission.id];
        const bestRank = bestResult ? bestResult.rank : null;

        let headline = '';
        let buttonLabel = '';
        if (isAllDone) {
            headline = t('menu.continueAllDone');
            buttonLabel = t('menu.btnContinue', { mission: targetMission.title });
        } else if (completed[targetMission.id]) {
            headline = t('menu.btnContinue', { mission: targetMission.title });
            buttonLabel = `[${targetMission.id}] ${t('common.ready')}`;
        } else {
            headline = t('menu.btnContinueNext', { mission: targetMission.title });
            buttonLabel = t('briefing.actionLaunch');
        }

        const riskKey = (targetMission.riskLevel || 'modere').toLowerCase();
        const riskLabel = t(`missions.riskLevels.${riskKey}`) || targetMission.riskLevel;
        const subDesc = t('menu.continueDesc', { id: targetMission.id, risk: riskLabel });

        container.innerHTML = `
            <div class="menu-primary-card" onclick="window.gameManager.openBriefing('${targetMission.id}')">
                <div class="primary-card-content">
                    <div class="primary-card-tag">
                        <span class="pulse-dot"></span>
                        <span class="primary-tag-text">${isResume ? t('common.inProgress') : t('missions.viewTitle')}</span>
                        ${bestRank ? `<span class="rank-badge rank-${bestRank.replace('+', 'p')}">${bestRank}</span>` : ''}
                    </div>
                    <div class="primary-card-title">${headline}</div>
                    <div class="primary-card-meta">${subDesc} • ${targetMission.target}</div>
                </div>
                <div class="primary-card-action">
                    <button class="btn btn-action primary-cta-btn" onclick="event.stopPropagation(); window.gameManager.openBriefing('${targetMission.id}')">
                        ${buttonLabel} ➔
                    </button>
                </div>
            </div>
        `;
    }

    renderDailyBanner() {
        const container = document.getElementById('menu-daily-banner-slot');
        if (!container) return;

        const t = (k, p) => window.t ? window.t(k, p) : k;
        const daily = window.getDailyMission();
        const todayStr = new Date().toISOString().split('T')[0];
        const isDone = window.storageManager.data.daily && window.storageManager.data.daily.lastDate === todayStr && window.storageManager.data.daily.completed;
        const streak = window.storageManager.data.stats.dailyStreak || 0;

        container.innerHTML = `
            <div class="daily-banner-card" onclick="window.gameManager.openDailyChallenge()">
                <div class="daily-banner-left">
                    <span class="daily-tag">${t('menu.dailyBannerTag', { date: todayStr })} ${streak > 0 ? `• ${t('menu.dailyStreak', { count: streak })}` : ''}</span>
                    <span class="daily-title">${daily.target}</span>
                    <span class="daily-meta">${t('daily.rewardLine', { stages: daily.stages.length, xp: daily.rewards.xp, cr: daily.rewards.credits })}</span>
                </div>
                <div>
                    <span class="badge-neon ${isDone ? 'status-locked' : ''}">
                        ${isDone ? t('menu.dailyDone') + ' ✓' : t('menu.dailyStart') + ' ➔'}
                    </span>
                </div>
            </div>
        `;
    }

    renderEndlessDashboard() {
        const depthEl = document.getElementById('endless-record-depth');
        const scoreEl = document.getElementById('endless-record-score');
        const multEl = document.getElementById('endless-depth-multiplier');
        const t = (k, p) => window.t ? window.t(k, p) : k;

        const bestDepth = window.storageManager.data.stats.endlessBestDepth || 0;
        const bestScore = window.storageManager.data.stats.endlessBestScore || 0;
        const formatNum = (n) => window.i18nManager ? window.i18nManager.formatNumber(n) : String(n);

        if (depthEl) depthEl.textContent = t('endless.stageTitle', { depth: bestDepth });
        if (scoreEl) scoreEl.textContent = `${formatNum(bestScore)} ${t('common.pts')}`;
        if (multEl) multEl.textContent = `x${(1.0 + Math.max(0, bestDepth - 1) * 0.25).toFixed(2)}`;
    }

    openDailyChallenge() {
        const daily = window.getDailyMission();
        this.currentMission = daily;
        this.missionMode = 'normal';

        const container = document.getElementById('briefing-content');
        if (container) {
            const t = (k, p) => window.t ? window.t(k, p) : k;
            const isDone = window.storageManager.data.daily && window.storageManager.data.daily.lastDate === daily.date && window.storageManager.data.daily.completed;
            const streak = window.storageManager.data.stats.dailyStreak || 0;

            let exploitHtml = '';
            if (daily.recommendedExploit) {
                const ex = daily.recommendedExploit;
                const inv = window.storageManager.data.inventory || {};
                const count = inv[ex.id] || 0;
                const catalogItem = (window.shopManager && window.shopManager.catalog) ? window.shopManager.catalog.find(c => c.id === ex.id) : null;
                const cost = catalogItem ? catalogItem.cost : 400;
                const icon = catalogItem ? catalogItem.icon : '📡';
                const canAfford = (window.storageManager.data.profile.credits || 0) >= cost;

                exploitHtml = `
                    <div class="briefing-exploit-card">
                        <div class="exploit-recommend-left">
                            <span class="exploit-recommend-icon">${icon}</span>
                            <div>
                                <div style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--ethone-violet-light); font-weight: 700;">
                                    ${t('briefing.recommendedHardware', { name: ex.name })}
                                </div>
                                <div style="font-size: 0.78rem; color: var(--text-secondary);">
                                    ${ex.reason}
                                </div>
                            </div>
                        </div>
                        <div>
                            ${count > 0 ? `
                                <span class="badge-neon" style="color: var(--status-success); border-color: rgba(16,185,129,0.4);">
                                    ${t('briefing.inStock', { count })} ✓
                                </span>
                            ` : `
                                <button class="btn btn-action" style="font-size: 0.75rem; padding: 5px 12px;"
                                        onclick="window.gameManager.quickBuyExploit('${ex.id}', ${cost}, 'DAILY')"
                                        ${canAfford ? '' : 'disabled'}>
                                    ${t('briefing.buyTool', { cost })}
                                </button>
                            `}
                        </div>
                    </div>
                `;
            }

            container.innerHTML = `
                <div class="briefing-intel-box">
                    <div class="briefing-act-header">${daily.actName}</div>
                    <div class="intel-header">
                        <h2>${daily.title}</h2>
                        <span class="briefing-risk-badge risk-${(daily.riskLevel || 'élevé').toLowerCase().replace(/\\s+/g, '-')}">
                            ${t('briefing.riskLabel', { level: t('missions.riskLevels.eleve') })}
                        </span>
                    </div>

                    ${daily.modifier ? `
                        <div style="background: rgba(255, 183, 3, 0.08); border: 1px solid rgba(255, 183, 3, 0.35); padding: 8px 12px; border-radius: var(--radius-sm); margin: 10px 0; font-family: var(--font-mono); font-size: 0.75rem; color: #ffb703;">
                            ⚠️ ${t('daily.modifierActive', { label: daily.modifier.label, desc: daily.modifier.desc })}
                        </div>
                    ` : ''}

                    <div class="intel-grid">
                        <div class="intel-col">
                            <p><strong>${t('briefing.target')} :</strong> ${daily.target}</p>
                            <p><strong>${t('briefing.chrono')} :</strong> ${daily.timeLimit}${t('common.sec')}</p>
                            <p><strong>${t('briefing.parTime')} :</strong> ≤ ${daily.parTime}${t('common.sec')}</p>
                        </div>
                        <div class="intel-col">
                            <p><strong>${t('briefing.xpReward')} :</strong> +${daily.rewards.xp} ${t('common.xp')}</p>
                            <p><strong>${t('briefing.creditsReward')} :</strong> +${daily.rewards.credits} ${t('common.cr')}</p>
                            <p><strong>${t('daily.streakCount', { count: streak })}</strong></p>
                            <p><strong>${t('common.status')} :</strong> ${isDone ? `<span class="status-locked">${t('common.completed')} ✓</span>` : t('common.ready')}</p>
                        </div>
                    </div>
                    <div class="intel-desc">
                        <p>${daily.briefing}</p>
                    </div>
                    ${exploitHtml}
                    <div class="intel-vectors">
                        <h4 style="font-family: var(--font-mono); font-size: 0.85rem; color: var(--text-highlight); margin-bottom: 6px;">${t('briefing.stagesCount', { count: daily.stages.length })}</h4>
                        <div class="vector-steps-list">
                            ${daily.stages.map((s, i) => `
                                <div class="vector-step-item">
                                    <div class="vector-step-header">
                                        <span class="step-num">0${i + 1} // ${s.operationPhase || s.name}</span>
                                        <span class="step-type badge-neon">${s.type.toUpperCase()}</span>
                                    </div>
                                    <div class="vector-step-objective">${s.objective || s.name}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
        }

        this.showScreen('screen-briefing');
    }

    quickBuyExploit(exploitId, cost, missionId) {
        if (window.storageManager.buyExploit(exploitId, cost)) {
            if (window.soundEngine) window.soundEngine.playSuccess();
            this.updateHud();
            if (window.shopManager) window.shopManager.updateInventoryHud();
            if (missionId === 'DAILY') {
                this.openDailyChallenge();
            } else {
                this.openBriefing(missionId);
            }
        } else {
            if (window.soundEngine) window.soundEngine.playError();
        }
    }

    bindGlobalEvents() {
        // SFX toggle
        const sfxBtn = document.getElementById('btn-toggle-sfx');
        if (sfxBtn) {
            sfxBtn.addEventListener('click', () => {
                const state = window.soundEngine.toggleSfx();
                sfxBtn.classList.toggle('muted', !state);
            });
            if (window.storageManager.data.settings.sfx === false) {
                sfxBtn.classList.add('muted');
            }
        }

        // Music toggle
        const musicBtn = document.getElementById('btn-toggle-music');
        if (musicBtn) {
            musicBtn.addEventListener('click', () => {
                const state = window.soundEngine.toggleMusic();
                musicBtn.classList.toggle('muted', !state);
            });
            if (window.storageManager.data.settings.music === false) {
                musicBtn.classList.add('muted');
            }
        }

        // Scanlines toggle
        const scanBtn = document.getElementById('btn-toggle-scanlines');
        if (scanBtn) {
            scanBtn.addEventListener('click', () => {
                document.body.classList.toggle('no-scanlines');
                const on = !document.body.classList.contains('no-scanlines');
                scanBtn.classList.toggle('active', on);
                window.storageManager.data.settings.scanlines = on;
                window.storageManager.save();
            });
            if (window.storageManager.data.settings.scanlines !== true) {
                document.body.classList.add('no-scanlines');
                scanBtn.classList.remove('active');
            } else {
                scanBtn.classList.add('active');
            }
        }

        // Language toggle
        const langBtn = document.getElementById('btn-toggle-lang');
        if (langBtn) {
            langBtn.addEventListener('click', () => {
                this.toggleLanguage();
            });
        }

        // Help Modal
        const helpBtn = document.getElementById('btn-open-help');
        const helpModal = document.getElementById('modal-help');
        const helpClose = document.getElementById('modal-help-close');
        if (helpBtn && helpModal) {
            helpBtn.addEventListener('click', () => helpModal.classList.add('open'));
        }
        if (helpClose && helpModal) {
            helpClose.addEventListener('click', () => helpModal.classList.remove('open'));
        }
        if (helpModal) {
            helpModal.addEventListener('click', (e) => {
                if (e.target === helpModal) helpModal.classList.remove('open');
            });
        }

        // Intel Dossier Modal
        const intelModal = document.getElementById('modal-intel');
        const intelClose = document.getElementById('modal-intel-close');
        if (intelClose && intelModal) {
            intelClose.addEventListener('click', () => intelModal.classList.remove('open'));
        }
        if (intelModal) {
            intelModal.addEventListener('click', (e) => {
                if (e.target === intelModal) intelModal.classList.remove('open');
            });
        }

        // Global keyboard handler
        this.globalKeyHandler = (e) => {
            if (e.key === 'Escape') {
                if (intelModal && intelModal.classList.contains('open')) {
                    intelModal.classList.remove('open');
                } else if (helpModal && helpModal.classList.contains('open')) {
                    helpModal.classList.remove('open');
                } else if (this.currentScreen === 'screen-hacking') {
                    this.abortMission();
                }
            }
        };
        window.addEventListener('keydown', this.globalKeyHandler);

        // Reset Data
        const resetBtn = document.getElementById('btn-reset-data');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                const t = (k, p) => window.t ? window.t(k, p) : k;
                if (confirm(t('stats.resetConfirm'))) {
                    window.storageManager.reset();
                    this.updateHud();
                    this.renderStats();
                    this.showScreen('screen-menu');
                }
            });
        }
    }

    renderMissionsList(tier = 1) {
        const container = document.getElementById('missions-grid');
        if (!container) return;

        const t = (k, p) => window.t ? window.t(k, p) : k;

        document.querySelectorAll('.tier-tab').forEach(tab => {
            const tabTier = parseInt(tab.getAttribute('data-tier'));
            tab.classList.toggle('active', tabTier === tier);
        });

        const unlocked = window.storageManager.data.unlockedMissions || ['M01'];
        const completed = window.storageManager.data.completedMissions || {};

        if (tier === 0) {
            this.openDailyChallenge();
            return;
        }

        const filtered = window.MISSIONS_DATA.filter(m => m.tier === tier);
        const formatNum = (n) => window.i18nManager ? window.i18nManager.formatNumber(n) : String(n);

        container.innerHTML = filtered.map(m => {
            const isUnlocked = unlocked.includes(m.id);
            const comp = completed[m.id];
            let rankBadge = '';
            if (comp) {
                rankBadge = `<span class="rank-stamp rank-${comp.rank}">${comp.rank}</span>`;
            }

            const riskKey = (m.riskLevel || 'modéré').toLowerCase().replace(/\s+/g, '-');
            const localizedRisk = t(`missions.riskLevels.${riskKey}`) || m.riskLevel;

            return `
                <div class="mission-card ${isUnlocked ? 'unlocked' : 'locked'}" 
                     onclick="${isUnlocked ? `window.gameManager.openBriefing('${m.id}')` : ''}"
                     role="button"
                     tabindex="${isUnlocked ? '0' : '-1'}"
                     aria-label="${m.title}">
                    <div class="mission-card-header">
                        <span class="mission-id">${m.id}</span>
                        <span class="variant-badge variant-${m.missionType}">${m.typeLabel}</span>
                        <span class="briefing-risk-badge risk-${riskKey}" style="font-size: 0.65rem; padding: 1px 6px;">${localizedRisk}</span>
                        ${rankBadge}
                    </div>
                    <div class="mission-title">${m.title}</div>
                    <div class="mission-target">${t('missions.targetLabel', { target: m.target })}</div>
                    <div class="mission-stages-summary">
                        ${m.stages.map((s, i) => `<span class="stage-tag">${i + 1}. ${s.operationPhase || s.type.toUpperCase()}</span>`).join(' ')}
                    </div>
                    ${comp ? `
                        <div style="font-size: 0.72rem; font-family: var(--font-mono); color: var(--text-secondary); margin-top: 6px; display: flex; justify-content: space-between;">
                            <span>${t('briefing.bestResult')} : <strong>${formatNum(comp.score || 0)} ${t('common.pts')}</strong></span>
                            <span>${comp.timeSpent || '--'}${t('common.sec')}</span>
                            ${comp.secondaryCompleted ? `<span style="color:#00f0ff;">★ ${t('missions.sPlusEligible')}</span>` : ''}
                        </div>
                    ` : ''}
                    <div class="mission-card-footer">
                        <span class="mission-reward">+${m.rewards.xp} ${t('common.xp')} | +${m.rewards.credits} ${t('common.cr')}</span>
                        <span class="mission-status">${isUnlocked ? t('missions.cardStatusOpen') + ' ➔' : t('missions.cardStatusLocked') + ' 🔒'}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    setMissionMode(mode) {
        this.missionMode = mode;
        const btnNormal = document.getElementById('btn-mode-normal');
        const btnScoreAttack = document.getElementById('btn-mode-score-attack');
        if (btnNormal && btnScoreAttack) {
            btnNormal.classList.toggle('active', mode === 'normal');
            btnScoreAttack.classList.toggle('active', mode === 'score_attack');
            btnScoreAttack.classList.toggle('score-attack', mode === 'score_attack');
        }
        if (window.soundEngine) window.soundEngine.playSelect();
    }

    openBriefing(missionId) {
        const mission = window.MISSIONS_DATA.find(m => m.id === missionId);
        if (!mission) return;
        this.currentMission = mission;
        this.missionMode = 'normal';

        const container = document.getElementById('briefing-content');
        if (container) {
            const t = (k, p) => window.t ? window.t(k, p) : k;
            const comp = window.storageManager.data.completedMissions[mission.id];
            const formatNum = (n) => window.i18nManager ? window.i18nManager.formatNumber(n) : String(n);

            let exploitHtml = '';
            if (mission.recommendedExploit) {
                const ex = mission.recommendedExploit;
                const inv = window.storageManager.data.inventory || {};
                const count = inv[ex.id] || 0;
                const catalogItem = (window.shopManager && window.shopManager.catalog) ? window.shopManager.catalog.find(c => c.id === ex.id) : null;
                const cost = catalogItem ? catalogItem.cost : 350;
                const icon = catalogItem ? catalogItem.icon : '⚡';
                const canAfford = (window.storageManager.data.profile.credits || 0) >= cost;

                exploitHtml = `
                    <div class="briefing-exploit-card">
                        <div class="exploit-recommend-left">
                            <span class="exploit-recommend-icon">${icon}</span>
                            <div>
                                <div style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--ethone-violet-light); font-weight: 700;">
                                    ${t('briefing.recommendedHardware', { name: ex.name })}
                                </div>
                                <div style="font-size: 0.78rem; color: var(--text-secondary);">
                                    ${ex.reason}
                                </div>
                            </div>
                        </div>
                        <div>
                            ${count > 0 ? `
                                <span class="badge-neon" style="color: var(--status-success); border-color: rgba(16,185,129,0.4);">
                                    ${t('briefing.inStock', { count })} ✓
                                </span>
                            ` : `
                                <button class="btn btn-action" style="font-size: 0.75rem; padding: 5px 12px;"
                                        onclick="window.gameManager.quickBuyExploit('${ex.id}', ${cost}, '${mission.id}')"
                                        ${canAfford ? '' : 'disabled'}>
                                    ${t('briefing.buyTool', { cost })}
                                </button>
                            `}
                        </div>
                    </div>
                `;
            }

            const riskKey = (mission.riskLevel || 'modéré').toLowerCase().replace(/\\s+/g, '-');
            const localizedRisk = t(`missions.riskLevels.${riskKey}`) || mission.riskLevel;

            container.innerHTML = `
                <div class="briefing-intel-box">
                    <div class="briefing-act-header">${mission.actName}</div>
                    <div class="intel-header">
                        <h2>${mission.id} // ${mission.title}</h2>
                        <div style="display:flex; gap:8px; align-items:center;">
                            <span class="variant-badge variant-${mission.missionType}">${mission.typeLabel}</span>
                            <span class="briefing-risk-badge risk-${riskKey}">
                                ${t('briefing.riskLabel', { level: localizedRisk })}
                            </span>
                        </div>
                    </div>

                    <!-- Mode Switcher -->
                    <div class="briefing-mode-bar">
                        <button class="mode-toggle-btn active" id="btn-mode-normal" onclick="window.gameManager.setMissionMode('normal')">
                            ${t('briefing.modeNormal')}
                        </button>
                        <button class="mode-toggle-btn" id="btn-mode-score-attack" onclick="window.gameManager.setMissionMode('score_attack')">
                            ⚡ ${t('briefing.modeScoreAttack')}
                        </button>
                    </div>

                    <!-- Secondary Goal Card Required for S+ -->
                    ${mission.secondaryGoal ? `
                        <div class="secondary-goal-card ${comp && comp.secondaryCompleted ? 'completed' : ''}">
                            <div style="display:flex; justify-content:space-between; align-items:center;">
                                <span style="font-family:var(--font-mono); font-size:0.75rem; color:#00f0ff; font-weight:700;">
                                    ★ ${t('briefing.secondaryLabel')} :
                                </span>
                                <span style="font-size:0.72rem; color:var(--text-secondary); font-family:var(--font-mono);">
                                    +${mission.secondaryGoal.bonusXP} ${t('common.xp')} | +${mission.secondaryGoal.bonusCredits} ${t('common.cr')}
                                </span>
                            </div>
                            <div style="font-size:0.85rem; color:var(--text-highlight); margin-top:4px;">
                                ${mission.secondaryGoal.label}
                            </div>
                        </div>
                    ` : ''}

                    <div class="intel-grid">
                        <div class="intel-col">
                            <p><strong>${t('briefing.target')} :</strong> ${mission.target}</p>
                            <p><strong>${t('briefing.chrono')} :</strong> ${mission.timeLimit}${t('common.sec')}</p>
                            <p><strong>${t('briefing.parTime')} :</strong> ≤ ${mission.parTime}${t('common.sec')}</p>
                        </div>
                        <div class="intel-col">
                            <p><strong>${t('briefing.xpReward')} :</strong> +${mission.rewards.xp} ${t('common.xp')}</p>
                            <p><strong>${t('briefing.creditsReward')} :</strong> +${mission.rewards.credits} ${t('common.cr')}</p>
                            <p><strong>${t('briefing.bestResult')} :</strong> ${comp ? `<span class="rank-stamp rank-${comp.rank}">${comp.rank}</span>` : t('briefing.bestNone')}</p>
                        </div>
                    </div>

                    ${comp ? `
                        <div style="background:var(--bg-surface-elevated); border:1px solid var(--border-subtle); padding:8px 12px; border-radius:var(--radius-sm); margin:10px 0; font-family:var(--font-mono); font-size:0.75rem; display:flex; justify-content:space-around; flex-wrap:wrap; gap:8px;">
                            <span>${t('briefing.bestResult')} : <strong>${formatNum(comp.score || 0)} ${t('common.pts')}</strong></span>
                            <span>${t('debrief.statTime')} <strong>${comp.timeSpent || '--'}${t('common.sec')}</strong></span>
                            <span>${t('debrief.statAccuracy')} <strong>${comp.accuracy || 100}%</strong></span>
                            <span>${t('debrief.statCombo')} <strong>x${comp.maxCombo || 1}</strong></span>
                        </div>
                    ` : ''}

                    <div class="intel-desc">
                        <p>${mission.briefing}</p>
                    </div>
                    ${exploitHtml}
                    <div class="intel-vectors">
                        <h4 style="font-family: var(--font-mono); font-size: 0.85rem; color: var(--text-highlight); margin-bottom: 6px;">${t('briefing.stagesCount', { count: mission.stages.length })}</h4>
                        <div class="vector-steps-list">
                            ${mission.stages.map((s, i) => `
                                <div class="vector-step-item">
                                    <div class="vector-step-header">
                                        <span class="step-num">0${i + 1} // ${s.operationPhase || s.name}</span>
                                        <span class="step-type badge-neon">${s.type.toUpperCase()}</span>
                                    </div>
                                    <div class="vector-step-objective">${s.objective || s.name}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
        }

        this.showScreen('screen-briefing');
    }

    startMission() {
        if (!this.currentMission) return;

        const overlay = document.getElementById('extraction-overlay');
        if (overlay) overlay.classList.remove('active');

        this.isEndless = false;
        this.isScoreAttack = (this.missionMode === 'score_attack');
        this.currentStageIndex = 0;
        this.timer = this.currentMission.timeLimit;
        this.traceLevel = 0;
        this.missionScore = 0;
        this.combo = 1;
        this.highestMissionCombo = 1;
        this.timeElapsed = 0;
        this.snifferActive = false;
        this.successfulActions = 0;
        this.mistakesCount = 0;
        this.exploitsUsedInMission = 0;

        this.showScreen('screen-hacking');
        window.shopManager.updateInventoryHud();

        this.renderTacticalPipeline();
        this.startTimers();
        this.loadStage(0);

        if (this.isScoreAttack) {
            const t = (k, p) => window.t ? window.t(k, p) : k;
            this.flashNotice(t('hud.scoreAttackNotice'));
        }

        if (window.soundEngine) {
            window.soundEngine.startAmbientDrone();
        }
    }

    startEndlessBreach() {
        const overlay = document.getElementById('extraction-overlay');
        if (overlay) overlay.classList.remove('active');

        this.isEndless = true;
        this.isScoreAttack = false;
        this.endlessDepth = 1;
        this.endlessScore = 0;
        this.endlessMultiplier = 1.0;
        this.timer = 50;
        this.traceLevel = 0;
        this.combo = 1;
        this.highestMissionCombo = 1;
        this.timeElapsed = 0;
        this.snifferActive = false;
        this.successfulActions = 0;
        this.mistakesCount = 0;
        this.exploitsUsedInMission = 0;

        this.currentMission = {
            id: 'ENDLESS',
            title: 'ENDLESS BREACH // RESIDUAL SWEEP',
            actName: 'RECURSIVE SWEEP',
            stages: [this.generateEndlessStage(1)],
            difficulty: 3,
            timeLimit: 50,
            parTime: 40,
            rewards: { xp: 0, credits: 0 }
        };

        this.currentStageIndex = 0;
        this.showScreen('screen-hacking');
        window.shopManager.updateInventoryHud();

        this.renderTacticalPipeline();
        this.startTimers();
        this.loadStage(0);

        const t = (k, p) => window.t ? window.t(k, p) : k;
        this.flashNotice(`🌀 ${t('endless.stageTitle', { depth: 1 })}`);

        if (window.soundEngine) {
            window.soundEngine.startAmbientDrone();
        }
    }

    generateEndlessStage(depth) {
        const types = ['handshake', 'firewall', 'crypto', 'sequence', 'nodes', 'extraction'];
        const type = types[(depth - 1) % types.length];
        const dTier = Math.min(5, 1 + Math.floor(depth / 3));

        const base = (() => {
            switch (type) {
                case 'handshake':
                    return {
                        type: 'handshake',
                        targetFreq: +(110 + ((depth * 19.7) % 130)).toFixed(1),
                        tolerance: Math.max(5, 11 - dTier),
                        ports: Math.min(5, 2 + Math.floor(depth / 4))
                    };
                case 'firewall':
                    const size = Math.min(6, 4 + Math.floor(depth / 5));
                    return {
                        type: 'firewall',
                        gridSize: size,
                        iceHazards: Math.min(6, 1 + dTier),
                        bonusCaches: 1
                    };
                case 'crypto':
                    return {
                        type: 'crypto',
                        targetLength: Math.min(5, 3 + Math.floor(depth / 5)),
                        rule: depth % 3 === 0 ? 'descending' : (depth % 2 === 0 ? 'even_only' : 'sum_target'),
                        ruleValue: 18 + (depth * 2)
                    };
                case 'sequence':
                    return {
                        type: 'sequence',
                        sequenceType: ['arithmetic', 'geometric', 'fibonacci', 'binary_shift'][depth % 4],
                        difficulty: dTier
                    };
                case 'nodes':
                    return {
                        type: 'nodes',
                        gridWidth: Math.min(5, 3 + Math.floor(depth / 4)),
                        gridHeight: 3
                    };
                case 'extraction':
                default:
                    return {
                        type: 'extraction',
                        dataTarget: 100 + (depth * 15),
                        windowSpeed: 1.0 + (dTier * 0.2)
                    };
            }
        })();

        return {
            ...base,
            get name() {
                const stageName = (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`stages.types.${type}.name`))
                    ? window.t(`stages.types.${type}.name`)
                    : type;
                const subnetLabel = (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey('endless.stageTitle'))
                    ? window.t('endless.stageTitle', { depth })
                    : `Strate ${depth}`;
                return `${stageName} [${subnetLabel}]`;
            },
            get operationPhase() {
                const subnetLabel = (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey('endless.stageTitle'))
                    ? window.t('endless.stageTitle', { depth }).toUpperCase()
                    : `STRATE ${depth}`;
                const phaseType = (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`stages.types.${type}.phase`))
                    ? window.t(`stages.types.${type}.phase`)
                    : type.toUpperCase();
                return `${subnetLabel} // ${phaseType}`;
            },
            get objective() {
                if (typeof window !== 'undefined' && window.t && window.i18nManager && window.i18nManager.hasKey(`stages.types.${type}.objective`)) {
                    return window.t(`stages.types.${type}.objective`);
                }
                return `Objectif de la strate ${depth}`;
            }
        };
    }

    renderTacticalPipeline() {
        const container = document.getElementById('hud-pipeline-steps');
        if (!container || !this.currentMission) return;

        const t = (k, p) => window.t ? window.t(k, p) : k;

        if (this.isEndless) {
            container.innerHTML = `
                <div class="pipeline-step-node active" title="Subnet">
                    <span class="step-node-badge">${this.endlessDepth}</span>
                    <span class="step-phase-name">${t('endless.stageTitle', { depth: this.endlessDepth })} (x${this.endlessMultiplier})</span>
                </div>
            `;
            const objVal = document.getElementById('hud-stage-objective');
            if (objVal && this.currentMission.stages[0]) {
                objVal.textContent = this.currentMission.stages[0].objective;
            }
            return;
        }

        container.innerHTML = this.currentMission.stages.map((stage, idx) => {
            let statusClass = 'pending';
            let badgeContent = `${idx + 1}`;
            if (idx < this.currentStageIndex) {
                statusClass = 'completed';
                badgeContent = '✓';
            } else if (idx === this.currentStageIndex) {
                statusClass = 'active';
                badgeContent = `${idx + 1}`;
            }

            const connector = idx < this.currentMission.stages.length - 1 ? `
                <div class="pipeline-step-connector ${idx < this.currentStageIndex ? 'completed' : ''}"></div>
            ` : '';

            return `
                <div class="pipeline-step-node ${statusClass}" title="${stage.objective || stage.name}">
                    <span class="step-node-badge">${badgeContent}</span>
                    <span class="step-phase-name">${stage.operationPhase || stage.name}</span>
                </div>
                ${connector}
            `;
        }).join('');

        const objVal = document.getElementById('hud-stage-objective');
        if (objVal && this.currentMission.stages[this.currentStageIndex]) {
            const cur = this.currentMission.stages[this.currentStageIndex];
            objVal.textContent = cur.objective || cur.name;
        }
    }

    startTimers() {
        this.stopTimers();
        const timerEl = document.getElementById('hud-mission-timer');

        this.timerInterval = setInterval(() => {
            this.timer--;
            this.timeElapsed++;

            if (timerEl) {
                const m = Math.floor(Math.max(0, this.timer) / 60);
                const s = Math.max(0, this.timer) % 60;
                timerEl.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
                timerEl.classList.toggle('timer-critical', this.timer <= 15);
            }

            const diff = this.isEndless ? Math.min(5, 1 + Math.floor(this.endlessDepth / 3)) : (this.currentMission ? (this.currentMission.difficulty || 2) : 2);
            const passiveRate = 0.25 + (diff * 0.12);
            this.traceLevel = Math.min(100, this.traceLevel + passiveRate);
            this.updateTraceHud();

            if (this.timer <= 0 || this.traceLevel >= 100) {
                this.finishMission(false);
            }
        }, 1000);
    }

    stopTimers() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    cleanupInfiltration() {
        this.stopTimers();
        if (this.activeMiniGame && typeof this.activeMiniGame.cleanup === 'function') {
            this.activeMiniGame.cleanup();
            this.activeMiniGame = null;
        }
        if (window.soundEngine) {
            window.soundEngine.stopAmbientDrone();
        }
    }

    updateTraceHud() {
        const traceFill = document.getElementById('hud-trace-fill');
        const traceVal = document.getElementById('hud-trace-val');
        const traceBoxLabel = document.getElementById('hud-trace-box-label');
        const pct = Math.min(100, Math.floor(this.traceLevel));

        if (traceFill) {
            traceFill.style.width = `${pct}%`;
            if (pct > 75) {
                traceFill.style.background = 'var(--status-danger)';
            } else if (pct > 45) {
                traceFill.style.background = 'var(--status-warning)';
            } else {
                traceFill.style.background = 'var(--ethone-violet-light)';
            }
        }
        if (traceVal) {
            traceVal.textContent = `${pct}%`;
        }
        if (traceBoxLabel && window.t) {
            traceBoxLabel.innerHTML = window.t('hud.trace', { pct: `<span id="hud-trace-val">${pct}%</span>` });
        }
    }

    penalizeTrace(amount) {
        this.mistakesCount++;
        this.traceLevel = Math.min(100, this.traceLevel + amount);
        this.combo = 1;
        this.updateTraceHud();
        this.updateIngameHud();

        const container = document.getElementById('screen-hacking');
        if (container) {
            container.classList.add('glitch-shake');
            setTimeout(() => container && container.classList.remove('glitch-shake'), 280);
        }

        if (this.traceLevel >= 100) {
            this.finishMission(false);
        }
    }

    loadStage(stageIndex) {
        if (!this.currentMission) return;
        if (!this.isEndless && stageIndex >= this.currentMission.stages.length) {
            this.finishMission(true);
            return;
        }

        this.currentStageIndex = stageIndex;
        const stageConfig = this.currentMission.stages[stageIndex];
        const container = document.getElementById('minigame-viewport');
        if (!container) return;

        if (this.activeMiniGame && typeof this.activeMiniGame.cleanup === 'function') {
            this.activeMiniGame.cleanup();
        }

        this.renderTacticalPipeline();
        this.updateIngameHud();
        this.flashStageBanner(stageConfig.operationPhase || stageConfig.name, this.isEndless ? this.endlessDepth : stageIndex + 1);

        switch (stageConfig.type) {
            case 'handshake':
                this.activeMiniGame = new HandshakeGame();
                break;
            case 'firewall':
                this.activeMiniGame = new FirewallGame();
                break;
            case 'crypto':
                this.activeMiniGame = new CryptoGame();
                break;
            case 'sequence':
                this.activeMiniGame = new SequenceGame();
                break;
            case 'nodes':
                this.activeMiniGame = new NodesGame();
                break;
            case 'extraction':
                this.activeMiniGame = new ExtractionGame();
                break;
            default:
                console.error('Unknown stage type:', stageConfig.type);
                return;
        }

        this.activeMiniGame.start(
            container,
            stageConfig,
            (stageScoreBonus) => this.onStageSuccess(stageScoreBonus),
            () => this.onStageFail()
        );
    }

    onStageSuccess(bonus = 200) {
        this.successfulActions += 3;
        window.storageManager.data.stats.miniGamesSolved++;

        if (this.isEndless) {
            const gainedScore = Math.floor(bonus * this.endlessMultiplier * this.combo);
            this.endlessScore += gainedScore;
            this.missionScore = this.endlessScore;
            this.combo = Math.min(5, this.combo + 1);
            if (this.combo > this.highestMissionCombo) {
                this.highestMissionCombo = this.combo;
            }

            this.timer += 15;
            this.traceLevel = Math.max(0, this.traceLevel - 15);
            this.endlessDepth++;
            this.endlessMultiplier = +(1.0 + (this.endlessDepth - 1) * 0.25).toFixed(2);

            if (window.soundEngine) window.soundEngine.playDepthUp();
            const t = (k, p) => window.t ? window.t(k, p) : k;
            this.flashNotice(t('endless.stageClearedNotice', { mult: this.endlessMultiplier }));

            this.updateIngameHud();
            this.updateTraceHud();

            this.currentMission.stages = [this.generateEndlessStage(this.endlessDepth)];
            setTimeout(() => {
                this.loadStage(0);
            }, 600);
            return;
        }

        const mult = this.isScoreAttack ? 1.25 : 1.0;
        this.missionScore += Math.floor(bonus * this.combo * mult);
        this.combo = Math.min(5, this.combo + 1);
        if (this.combo > this.highestMissionCombo) {
            this.highestMissionCombo = this.combo;
        }

        this.updateIngameHud();
        this.renderTacticalPipeline();

        if (this.currentStageIndex + 1 < this.currentMission.stages.length) {
            setTimeout(() => {
                this.loadStage(this.currentStageIndex + 1);
            }, 600);
        } else {
            this.finishMission(true);
        }
    }

    onStageFail() {
        this.finishMission(false);
    }

    updateIngameHud() {
        const stageIndicator = document.getElementById('hud-stage-counter');
        const scoreVal = document.getElementById('hud-mission-score');
        const comboVal = document.getElementById('hud-combo-multiplier');
        const t = (k, p) => window.t ? window.t(k, p) : k;

        if (stageIndicator) {
            if (this.isEndless) {
                stageIndicator.textContent = t('endless.stageTitle', { depth: this.endlessDepth });
            } else if (this.currentMission) {
                stageIndicator.textContent = t('hud.stage', { current: this.currentStageIndex + 1, total: this.currentMission.stages.length });
            }
        }
        if (scoreVal) {
            scoreVal.textContent = Math.floor(this.missionScore);
        }
        if (comboVal) {
            comboVal.textContent = `x${this.combo}`;
        }
    }

    flashStageBanner(title, stageNum) {
        let banner = document.getElementById('stage-transition-banner');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'stage-transition-banner';
            banner.className = 'stage-transition-banner';
            document.getElementById('screen-hacking').appendChild(banner);
        }
        const t = (k, p) => window.t ? window.t(k, p) : k;
        const stagePrefix = this.isEndless 
            ? (t('hud.recursiveDepth') || 'RECURSIVE DEPTH') 
            : t('hud.stage', { current: stageNum, total: (this.currentMission && this.currentMission.stages) ? this.currentMission.stages.length : stageNum });
        banner.innerHTML = `
            <div class="banner-stage-num">${stagePrefix}</div>
            <div class="banner-stage-title">${title}</div>
        `;
        banner.classList.add('visible');
        setTimeout(() => banner && banner.classList.remove('visible'), 1400);
    }

    triggerExploit(exploitId) {
        const t = (k, p) => window.t ? window.t(k, p) : k;
        if (this.isScoreAttack) {
            this.flashNotice(t('hud.scoreAttackNotice'));
            if (window.soundEngine) window.soundEngine.playError();
            return;
        }

        if (!window.storageManager.useExploit(exploitId)) {
            if (window.soundEngine) window.soundEngine.playError();
            return;
        }

        this.exploitsUsedInMission++;
        if (window.soundEngine) window.soundEngine.playExploitUsed();

        switch (exploitId) {
            case 'overclock':
                this.timer += 15;
                this.flashNotice(t('hud.exploitNotices.overclock'));
                break;
            case 'icebreaker':
                if (this.activeMiniGame instanceof FirewallGame) {
                    this.activeMiniGame.neutralizeIce();
                } else {
                    this.flashNotice(t('hud.exploitNotices.icebreaker'));
                }
                break;
            case 'cryptoworm':
                if (this.activeMiniGame instanceof CryptoGame) {
                    this.activeMiniGame.applyCryptoWorm();
                } else {
                    this.flashNotice(t('hud.exploitNotices.cryptoworm'));
                }
                break;
            case 'packetsniffer':
                this.snifferActive = true;
                this.flashNotice(t('hud.exploitNotices.packetsniffer'));
                break;
            case 'empburst':
                this.traceLevel = 0;
                this.updateTraceHud();
                this.flashNotice(t('hud.exploitNotices.empburst'));
                break;
        }

        window.shopManager.updateInventoryHud();
        this.updateHud();
    }

    flashNotice(text) {
        const container = document.getElementById('screen-hacking');
        if (!container) return;
        let toast = document.getElementById('ingame-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'ingame-toast';
            toast.className = 'ingame-toast';
            container.appendChild(toast);
        }
        toast.textContent = text;
        toast.classList.add('show');
        setTimeout(() => toast && toast.classList.remove('show'), 2200);
    }

    finishMission(success) {
        this.stopTimers();
        if (this.activeMiniGame && typeof this.activeMiniGame.cleanup === 'function') {
            this.activeMiniGame.cleanup();
            this.activeMiniGame = null;
        }

        const mission = this.currentMission;
        if (!mission) return;

        if (this.isEndless) {
            const finalDepth = this.endlessDepth;
            const finalScore = this.endlessScore;
            const recordRes = window.storageManager.recordEndlessResult(finalDepth, finalScore);

            const earnedXP = finalDepth * 250;
            const earnedCredits = finalDepth * 150;
            const levelResult = window.storageManager.addXP(earnedXP);
            window.storageManager.addCredits(earnedCredits);
            window.achievementManager.checkAll();

            if (recordRes.isNewDepthRecord || recordRes.isNewScoreRecord) {
                if (window.soundEngine) window.soundEngine.playPersonalBest();
            } else if (window.soundEngine) {
                window.soundEngine.playSuccess();
            }

            this.renderDebrief(true, {
                isEndless: true,
                endlessDepth: finalDepth,
                finalScore,
                recordRes,
                timeSpent: this.timeElapsed,
                earnedXP,
                earnedCredits,
                levelResult
            });
            this.showScreen('screen-debrief');
            return;
        }

        if (success) {
            this.currentStageIndex = mission.stages.length;
            this.renderTacticalPipeline();

            if (mission.intelUnlock) {
                window.storageManager.unlockIntel(mission.id);
            }

            const accuracy = Math.min(100, Math.max(0, Math.round((this.successfulActions / Math.max(1, this.successfulActions + this.mistakesCount)) * 100)));

            let secondaryCompleted = false;
            if (mission.secondaryGoal) {
                const sg = mission.secondaryGoal;
                if (sg.id === 'no_trace') {
                    secondaryCompleted = this.traceLevel <= sg.targetVal;
                } else if (sg.id === 'speed_par') {
                    secondaryCompleted = this.timeElapsed <= sg.targetVal;
                } else if (sg.id === 'no_exploit') {
                    secondaryCompleted = this.exploitsUsedInMission === 0;
                } else if (sg.id === 'max_combo_3') {
                    secondaryCompleted = this.highestMissionCombo >= sg.targetVal;
                } else if (sg.id === 'perfect_accuracy') {
                    secondaryCompleted = accuracy >= sg.targetVal;
                }
            }

            const parTime = mission.parTime || 60;
            const metParTime = this.timeElapsed <= parTime;
            const metTrace = this.traceLevel < 20;
            const metAccuracy = accuracy >= 95;
            const metSecondary = secondaryCompleted;

            let rank = 'C';
            if (metSecondary && metParTime && metTrace && metAccuracy) {
                rank = 'S+';
            } else if (metParTime && this.traceLevel < 35 && accuracy >= 85) {
                rank = 'S';
            } else if (this.timeElapsed <= parTime * 1.3 && this.traceLevel < 60) {
                rank = 'A';
            } else if (this.timeElapsed <= parTime * 1.7 && this.traceLevel < 80) {
                rank = 'B';
            } else if (this.traceLevel >= 85 || this.timeElapsed > parTime * 2.0) {
                rank = 'D';
            }

            const timeBonus = Math.max(0, Math.floor((mission.timeLimit - this.timeElapsed) * 15));
            const traceDeduction = Math.floor(this.traceLevel * 6);
            const accuracyBonus = Math.floor(accuracy * 5);
            let finalScore = this.missionScore + timeBonus - traceDeduction + accuracyBonus + ((mission.difficulty || 2) * 400);

            if (secondaryCompleted && mission.secondaryGoal) {
                finalScore += 500;
            }
            if (this.snifferActive) finalScore = Math.floor(finalScore * 1.5);
            if (this.isScoreAttack) finalScore = Math.floor(finalScore * 1.25);
            finalScore = Math.max(100, finalScore);

            let earnedXP = mission.rewards.xp;
            let earnedCredits = mission.rewards.credits;
            if (secondaryCompleted && mission.secondaryGoal) {
                earnedXP += mission.secondaryGoal.bonusXP || 0;
                earnedCredits += mission.secondaryGoal.bonusCredits || 0;
            }

            if (rank === 'S+') {
                earnedXP = Math.floor(earnedXP * 1.75);
                earnedCredits = Math.floor(earnedCredits * 1.75);
            } else if (rank === 'S') {
                earnedXP = Math.floor(earnedXP * 1.5);
                earnedCredits = Math.floor(earnedCredits * 1.5);
            } else if (rank === 'A') {
                earnedXP = Math.floor(earnedXP * 1.25);
                earnedCredits = Math.floor(earnedCredits * 1.25);
            }
            if (this.snifferActive) earnedCredits = Math.floor(earnedCredits * 1.5);

            let nextMissionId = null;
            let recordRes = null;

            if (mission.isDaily) {
                recordRes = window.storageManager.recordDailyResult(finalScore);
            } else if (this.isScoreAttack) {
                recordRes = window.storageManager.recordScoreAttackResult(finalScore);
            } else {
                const currentIdx = window.MISSIONS_DATA.findIndex(m => m.id === mission.id);
                const nextMission = window.MISSIONS_DATA[currentIdx + 1];
                nextMissionId = nextMission ? nextMission.id : null;
                recordRes = window.storageManager.recordMissionResult(
                    mission.id, finalScore, rank, this.timeElapsed, accuracy, this.highestMissionCombo, secondaryCompleted, nextMissionId
                );
            }

            const levelResult = window.storageManager.addXP(earnedXP);
            window.storageManager.addCredits(earnedCredits);

            if (this.highestMissionCombo > window.storageManager.data.stats.highestCombo) {
                window.storageManager.data.stats.highestCombo = this.highestMissionCombo;
                window.storageManager.save();
            }

            window.achievementManager.checkAll();

            const overlay = document.getElementById('extraction-overlay');
            if (overlay) overlay.classList.add('active');

            if (recordRes && (recordRes.isPersonalRecord || recordRes.isNewBestScore || recordRes.isNewRecord)) {
                if (window.soundEngine) window.soundEngine.playPersonalBest();
            } else {
                if (window.soundEngine) window.soundEngine.playSuccess();
            }

            setTimeout(() => {
                if (overlay) overlay.classList.remove('active');
                this.renderDebrief(true, {
                    rank,
                    finalScore,
                    timeSpent: this.timeElapsed,
                    accuracy,
                    secondaryCompleted,
                    recordRes,
                    earnedXP,
                    earnedCredits,
                    levelResult,
                    nextMissionId,
                    isDaily: mission.isDaily,
                    isScoreAttack: this.isScoreAttack,
                    isM20Final: (mission.id === 'M20'),
                    intelUnlock: mission.intelUnlock,
                    criteria: {
                        parTime: { target: parTime, actual: this.timeElapsed, met: metParTime },
                        trace: { target: 20, actual: Math.floor(this.traceLevel), met: metTrace },
                        accuracy: { target: 95, actual: accuracy, met: metAccuracy },
                        secondary: { label: mission.secondaryGoal ? mission.secondaryGoal.label : '', met: metSecondary }
                    }
                });
                this.showScreen('screen-debrief');
            }, 1400);

        } else {
            window.storageManager.recordMissionFailure();
            this.renderDebrief(false, {
                trace: Math.floor(this.traceLevel),
                timeSpent: this.timeElapsed,
                isEndless: this.isEndless
            });
            if (window.soundEngine) window.soundEngine.playAlarm();
            this.showScreen('screen-debrief');
        }
    }

    renderDebrief(success, data) {
        const container = document.getElementById('debrief-content');
        if (!container) return;

        const t = (k, p) => window.t ? window.t(k, p) : k;
        const formatNum = (n) => window.i18nManager ? window.i18nManager.formatNumber(n) : String(n);

        if (data.isEndless) {
            let endlessPbHtml = '';
            if (data.recordRes) {
                const rr = data.recordRes;
                const hasPrevScore = rr.previousBestScore && rr.previousBestScore > 0;
                const delta = rr.scoreDelta || 0;
                let deltaText = '';
                let deltaClass = 'delta-neutral';
                if (!hasPrevScore) {
                    deltaText = t('debrief.pbFirstRecord');
                    deltaClass = 'delta-positive';
                } else if (delta > 0) {
                    deltaText = `+${formatNum(delta)} ${t('common.pts')}`;
                    deltaClass = 'delta-positive';
                } else if (delta === 0) {
                    deltaText = t('debrief.pbSame');
                    deltaClass = 'delta-neutral';
                } else {
                    deltaText = `${formatNum(delta)} ${t('common.pts')}`;
                    deltaClass = 'delta-negative';
                }

                endlessPbHtml = `
                    <div class="personal-record-card ${rr.isPersonalRecord ? 'is-new-record' : ''}">
                        <div class="pr-card-header">
                            <span class="pr-card-badge">${rr.isPersonalRecord ? '★ ' + t('debrief.prTitle') : t('debrief.pbHeader')}</span>
                            <div class="pr-tags">
                                ${rr.isNewDepthRecord ? `<span class="badge-neon">⚡ ${t('debrief.endlessNewDepth')}</span>` : ''}
                                ${rr.isNewScoreRecord ? `<span class="badge-neon">★ ${t('debrief.endlessNewScore')}</span>` : ''}
                            </div>
                        </div>
                        <div class="pr-comparison-grid">
                            <div class="pr-stat-box">
                                <span class="pr-stat-label">${t('debrief.pbPrevious')}</span>
                                <span class="pr-stat-val">${hasPrevScore ? formatNum(rr.previousBestScore) + ' ' + t('common.pts') : '—'}</span>
                            </div>
                            <div class="pr-stat-box pr-current">
                                <span class="pr-stat-label">${t('debrief.pbCurrent')}</span>
                                <span class="pr-stat-val">${formatNum(data.finalScore || 0)} ${t('common.pts')}</span>
                            </div>
                            <div class="pr-stat-box pr-delta ${deltaClass}">
                                <span class="pr-stat-label">${t('debrief.pbDelta')}</span>
                                <span class="pr-stat-val">${deltaText}</span>
                            </div>
                        </div>
                    </div>
                `;
            }

            container.innerHTML = `
                <div class="debrief-card debrief-success">
                    <div class="debrief-header">
                        <span class="badge-neon">${t('debrief.endlessTitle')}</span>
                        <h2>${t('debrief.endlessDepthReached', { depth: data.endlessDepth })}</h2>
                    </div>

                    ${endlessPbHtml}

                    <div class="debrief-rank-showcase">
                        <div class="rank-circle rank-Sp">
                            <span class="rank-letter">${data.endlessDepth}</span>
                            <span class="rank-sub">${t('common.rank')}</span>
                        </div>
                        <div>
                            <span style="font-size: 0.75rem; color: var(--text-muted); font-family: var(--font-mono);">${t('debrief.endlessScore')}</span>
                            <div class="score-hero-val">${formatNum(data.finalScore || 0)} ${t('common.pts')}</div>
                        </div>
                    </div>

                    <div class="debrief-breakdown-grid">
                        <div class="breakdown-col">
                            <div class="b-item"><span>${t('debrief.endlessStatDepth')}</span> <strong>${t('endless.stageTitle', { depth: data.endlessDepth })}</strong></div>
                            <div class="b-item"><span>${t('debrief.endlessStatTime')}</span> <strong>${data.timeSpent}${t('common.sec')}</strong></div>
                            <div class="b-item"><span>${t('debrief.statCombo')}</span> <strong>x${this.highestMissionCombo}</strong></div>
                        </div>
                        <div class="breakdown-col">
                            <div class="b-item"><span>${t('debrief.statXp')}</span> <strong style="color: var(--ethone-violet-light);">+${data.earnedXP} ${t('common.xp')}</strong></div>
                            <div class="b-item"><span>${t('debrief.statCredits')}</span> <strong style="color: var(--status-success);">+${data.earnedCredits} ${t('common.cr')}</strong></div>
                            ${data.levelResult && data.levelResult.leveledUp ? `<div class="b-item" style="color: var(--status-warning);"><span>${t('debrief.levelUpMsg', { level: data.levelResult.newLevel })}</span></div>` : ''}
                        </div>
                    </div>

                    <div class="debrief-actions">
                        <button class="btn btn-secondary" onclick="window.gameManager.showScreen('screen-menu')">${t('debrief.btnReturnMenu')}</button>
                        <button class="btn btn-action primary-cta-btn" onclick="window.gameManager.startEndlessBreach()">${t('debrief.endlessNewDive')} ↺</button>
                    </div>
                </div>
            `;
            return;
        }

        if (success) {
            let finaleEpilogueHtml = '';
            if (data.isM20Final) {
                finaleEpilogueHtml = `
                    <div class="finale-epilogue-banner">
                        <span class="badge-neon" style="color: #00f0ff; border-color: #00f0ff;">${t('finale.badge')}</span>
                        <h3 style="font-family: var(--font-mono); font-size: 1.15rem; color: var(--text-highlight); margin: 8px 0;">${t('finale.headline')}</h3>
                        <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 8px;">${t('finale.body1')}</p>
                        <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 8px;">${t('finale.body2')}</p>
                        <p style="font-size: 0.82rem; color: var(--ethone-violet-light); line-height: 1.5;">${t('finale.body3')}</p>
                    </div>
                `;
            }

            let intelHtml = '';
            if (data.intelUnlock) {
                const intel = data.intelUnlock;
                intelHtml = `
                    <div class="debrief-intel-box">
                        <div class="debrief-intel-header">
                            <span class="intel-tag">${t('debrief.intelBoxTitle')}</span>
                            <span class="intel-classification">${intel.classification || 'CONFIDENTIEL'}</span>
                        </div>
                        <div class="debrief-intel-title">${intel.title}</div>
                        <div class="debrief-intel-snippet">${intel.snippet}</div>
                    </div>
                `;
            }

            let pbCardHtml = '';
            if (data.recordRes) {
                const rr = data.recordRes;
                const hasPrev = rr.previousBestScore && rr.previousBestScore > 0;
                const delta = rr.scoreDelta || 0;
                let deltaClass = 'delta-neutral';
                let deltaText = '';

                if (!hasPrev) {
                    deltaText = t('debrief.pbFirstRecord');
                    deltaClass = 'delta-positive';
                } else if (delta > 0) {
                    deltaText = `+${formatNum(delta)} ${t('common.pts')}`;
                    deltaClass = 'delta-positive';
                } else if (delta === 0) {
                    deltaText = t('debrief.pbSame');
                    deltaClass = 'delta-neutral';
                } else {
                    deltaText = `${formatNum(delta)} ${t('common.pts')}`;
                    deltaClass = 'delta-negative';
                }

                pbCardHtml = `
                    <div class="personal-record-card ${rr.isPersonalRecord ? 'is-new-record' : ''}">
                        <div class="pr-card-header">
                            <span class="pr-card-badge">${rr.isPersonalRecord ? '★ ' + t('debrief.prTitle') : t('debrief.pbHeader')}</span>
                            <div class="pr-tags">
                                ${rr.isNewBestScore || rr.isNewRecord ? `<span class="badge-neon">★ ${t('debrief.prBestScore')}</span>` : ''}
                                ${rr.isNewBestTime ? `<span class="badge-neon">⚡ ${t('debrief.prBestTime')}</span>` : ''}
                                ${rr.isNewBestRank ? `<span class="badge-neon">💎 ${t('debrief.prBestRank')}</span>` : ''}
                            </div>
                        </div>
                        <div class="pr-comparison-grid">
                            <div class="pr-stat-box">
                                <span class="pr-stat-label">${t('debrief.pbPrevious')}</span>
                                <span class="pr-stat-val">${hasPrev ? formatNum(rr.previousBestScore) + ' ' + t('common.pts') : '—'}</span>
                            </div>
                            <div class="pr-stat-box pr-current">
                                <span class="pr-stat-label">${t('debrief.pbCurrent')}</span>
                                <span class="pr-stat-val">${formatNum(data.finalScore)} ${t('common.pts')}</span>
                            </div>
                            <div class="pr-stat-box pr-delta ${deltaClass}">
                                <span class="pr-stat-label">${t('debrief.pbDelta')}</span>
                                <span class="pr-stat-val">${deltaText}</span>
                            </div>
                        </div>
                    </div>
                `;
            }

            let rankTip = '';
            if (data.rank === 'S+') {
                rankTip = `
                    <div class="rank-feedback-banner rank-splus-banner">
                        💎 ${t('debrief.rankSPlusTitle')}
                    </div>
                `;
            } else if (data.rank === 'S') {
                rankTip = `
                    <div class="rank-feedback-banner rank-s-banner">
                        ⭐ ${t('debrief.rankSTitle')}
                    </div>
                `;
            } else {
                rankTip = `
                    <div class="rank-feedback-banner rank-other-banner">
                        ${t('debrief.rankOtherTitle')}
                    </div>
                `;
            }

            const crit = data.criteria;
            const parMet = crit.parTime.met;
            const traceMet = crit.trace.met;
            const accMet = crit.accuracy.met;
            const secMet = crit.secondary.met;
            const criteriaCount = [parMet, traceMet, accMet, secMet].filter(Boolean).length;
            const secondaryLabel = crit.secondary.label || (data.isDaily ? t('missions.tabDaily') : (data.isScoreAttack ? t('briefing.modeScoreAttack') : 'N/A'));

            const evalChecklistHtml = `
                <div class="rank-evaluation-box">
                    <div class="eval-header">
                        <span class="eval-title">${t('debrief.criteriaHeader')}</span>
                        <span class="eval-summary-badge ${data.rank === 'S+' ? 'badge-splus' : ''}">
                            ${data.rank === 'S+' ? '✦ S+ MASTERY' : `${criteriaCount}/4 ${t('common.ready')}`}
                        </span>
                    </div>
                    <div class="eval-checklist">
                        <div class="eval-item ${parMet ? 'met' : 'unmet'}">
                            <span class="eval-check">${parMet ? '✓' : '✗'}</span>
                            <span class="eval-desc">${t('debrief.criteriaParTime', { actual: crit.parTime.actual, target: crit.parTime.target })}</span>
                        </div>
                        <div class="eval-item ${traceMet ? 'met' : 'unmet'}">
                            <span class="eval-check">${traceMet ? '✓' : '✗'}</span>
                            <span class="eval-desc">${t('debrief.criteriaTrace', { actual: crit.trace.actual })}</span>
                        </div>
                        <div class="eval-item ${accMet ? 'met' : 'unmet'}">
                            <span class="eval-check">${accMet ? '✓' : '✗'}</span>
                            <span class="eval-desc">${t('debrief.criteriaAccuracy', { actual: crit.accuracy.actual })}</span>
                        </div>
                        <div class="eval-item ${secMet ? 'met' : 'unmet'}">
                            <span class="eval-check">${secMet ? '✓' : '✗'}</span>
                            <span class="eval-desc">${t('debrief.criteriaSecondary', { label: secondaryLabel })}</span>
                        </div>
                    </div>
                </div>
            `;

            container.innerHTML = `
                <div class="debrief-card debrief-success">
                    <div class="debrief-header">
                        <span class="badge-neon">${data.isScoreAttack ? t('debrief.scoreAttackDone') : (data.isDaily ? t('missions.tabDaily') : t('debrief.successTitle'))}</span>
                        <h2>${this.currentMission.title}</h2>
                    </div>

                    ${finaleEpilogueHtml}
                    ${pbCardHtml}

                    <div class="debrief-rank-showcase">
                        <div class="rank-circle rank-${data.rank.replace('+', 'p')}">
                            <span class="rank-letter">${data.rank}</span>
                            <span class="rank-sub">${t('common.rank')}</span>
                        </div>
                        <div>
                            <span style="font-size: 0.75rem; color: var(--text-muted); font-family: var(--font-mono);">${t('debrief.totalScore')}</span>
                            <div class="score-hero-val">${formatNum(data.finalScore)} ${t('common.pts')}</div>
                        </div>
                    </div>

                    ${rankTip}
                    ${evalChecklistHtml}

                    <div class="debrief-breakdown-grid" style="margin-top: 16px;">
                        <div class="breakdown-col">
                            <div class="b-item"><span>${t('debrief.statTime')}</span> <strong>${data.timeSpent}${t('common.sec')}</strong></div>
                            <div class="b-item"><span>${t('debrief.statAccuracy')}</span> <strong>${data.accuracy}%</strong></div>
                            <div class="b-item"><span>${t('debrief.statTrace')}</span> <strong>${Math.floor(this.traceLevel)}%</strong></div>
                            <div class="b-item"><span>${t('debrief.statCombo')}</span> <strong>x${this.highestMissionCombo}</strong></div>
                        </div>
                        <div class="breakdown-col">
                            <div class="b-item"><span>${t('debrief.statXp')}</span> <strong style="color: var(--ethone-violet-light);">+${data.earnedXP} ${t('common.xp')}</strong></div>
                            <div class="b-item"><span>${t('debrief.statCredits')}</span> <strong style="color: var(--status-success);">+${data.earnedCredits} ${t('common.cr')}</strong></div>
                            ${data.levelResult && data.levelResult.leveledUp ? `<div class="b-item" style="color: var(--status-warning);"><span>${t('debrief.levelUpMsg', { level: data.levelResult.newLevel })}</span></div>` : ''}
                        </div>
                    </div>

                    ${intelHtml}

                    <div class="debrief-actions">
                        <button class="btn btn-secondary" onclick="window.gameManager.showScreen('screen-missions')">${t('debrief.btnMissionsList')}</button>
                        <button class="btn btn-secondary" onclick="window.gameManager.startMission()">${t('debrief.btnReplay')} ↺</button>
                        ${data.nextMissionId ? `
                            <button class="btn btn-action primary-cta-btn" onclick="window.gameManager.openBriefing('${data.nextMissionId}')">
                                ${t('debrief.btnNextMission', { id: data.nextMissionId })} ➔
                            </button>
                        ` : `
                            <button class="btn btn-action primary-cta-btn" onclick="window.gameManager.showScreen('screen-menu')">${t('debrief.btnReturnMenu')}</button>
                        `}
                    </div>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div class="debrief-card debrief-fail">
                    <div class="debrief-header">
                        <span class="badge-danger">${t('debrief.failTitle')}</span>
                        <h2>${this.currentMission.title}</h2>
                    </div>

                    <div style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.6;">
                        <p>${t('debrief.failDesc')}</p>
                        <p style="margin-top: 8px; font-family: var(--font-mono); color: var(--text-muted);">
                            ${t('debrief.failDetails', { trace: data.trace, time: data.timeSpent })}
                        </p>
                    </div>

                    <div class="debrief-actions">
                        <button class="btn btn-secondary" onclick="window.gameManager.showScreen('screen-missions')">${t('common.back')}</button>
                        <button class="btn btn-action primary-cta-btn" onclick="window.gameManager.startMission()">${t('common.retry')} ↺</button>
                    </div>
                </div>
            `;
        }
    }

    renderStats() {
        const stats = window.storageManager.data.stats || {};
        const profile = window.storageManager.data.profile || {};
        const completed = Object.keys(window.storageManager.data.completedMissions || {}).length;
        const unlockedIntelList = window.storageManager.data.unlockedIntel || [];
        const t = (k, p) => window.t ? window.t(k, p) : k;
        const formatNum = (n) => window.i18nManager ? window.i18nManager.formatNumber(n) : String(n);

        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };

        const ratingText = (window.t && profile.ratingKey) ? window.t('ranks.serviceRatings.' + profile.ratingKey) : (profile.rating || 'INITIATE');
        const activeTitleObj = (window.TITLES_CATALOG || []).find(t => t.id === profile.activeTitle);
        const titleText = activeTitleObj ? activeTitleObj.name : (profile.activeTitle || 'OPERATOR');

        setVal('stat-profile-handle', profile.handle || 'OPERATOR');
        setVal('stat-profile-title', titleText);
        setVal('stat-profile-rating', ratingText);
        setVal('stat-profile-level', profile.level || 1);
        setVal('stat-profile-xp', `${formatNum(profile.xp || 0)} / ${formatNum(profile.xpNeeded || 1000)}`);
        setVal('stat-profile-credits', `${formatNum(profile.credits || 0)} ${t('common.cr')}`);

        setVal('stat-completed-count', `${completed} / 20`);
        setVal('stat-s-plus-ranks', stats.sPlusRankCount || 0);
        setVal('stat-s-ranks', stats.sRankCount || 0);
        setVal('stat-perfect-count', stats.perfectMissionsCount || 0);
        setVal('stat-endless-depth', t('endless.stageTitle', { depth: stats.endlessBestDepth || 0 }));
        setVal('stat-score-attack-record', `${formatNum(stats.scoreAttackBestScore || 0)} ${t('common.pts')}`);
        const streakDays = stats.dailyStreak || 0;
        setVal('stat-daily-streak', streakDays === 1 ? t('common.daysSingular') : t('common.daysPlural', { count: streakDays }));
        setVal('stat-high-score', `${formatNum(stats.highestScore || 0)} ${t('common.pts')}`);
        setVal('stat-high-combo', `x${stats.highestCombo || 1}`);
        setVal('stat-minigames-solved', stats.miniGamesSolved || 0);
        setVal('stat-exploits-used', stats.exploitsUsed || 0);

        setVal('stat-intel-unlocked-counter', `${unlockedIntelList.length} / 20`);

        const intelGrid = document.getElementById('stat-intel-logs-container');
        if (intelGrid) {
            intelGrid.innerHTML = window.MISSIONS_DATA.map(m => {
                const isUnlocked = unlockedIntelList.includes(m.id);
                const intel = m.intelUnlock || { title: m.title, classification: 'CONFIDENTIEL', snippet: 'Information non disponible.' };
                return `
                    <div class="intel-archive-card ${isUnlocked ? 'unlocked' : 'locked'}"
                         onclick="${isUnlocked ? `window.gameManager.viewIntelDossier('${m.id}')` : ''}"
                         title="${isUnlocked ? 'Consulter' : t('common.locked')}">
                        <div class="intel-card-header">
                            <span class="intel-card-id">${m.id} // ${m.title}</span>
                            <span class="intel-classification" style="font-size: 0.65rem;">
                                ${isUnlocked ? intel.classification : t('common.locked')}
                            </span>
                        </div>
                        <div class="intel-card-title">
                            ${isUnlocked ? intel.title : '---'}
                        </div>
                        <div class="intel-card-snippet">
                            ${isUnlocked ? intel.snippet : '...'}
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    viewIntelDossier(missionId) {
        const mission = window.MISSIONS_DATA.find(m => m.id === missionId);
        if (!mission || !mission.intelUnlock) return;
        const intel = mission.intelUnlock;
        const modal = document.getElementById('modal-intel');
        if (modal) {
            const classEl = document.getElementById('intel-modal-class');
            const idEl = document.getElementById('intel-modal-id');
            const headEl = document.getElementById('intel-modal-heading');
            const textEl = document.getElementById('intel-modal-text');
            const classPrefix = (window.t ? window.t('intelModal.classificationLabel') : 'CLASSIFICATION :');
            if (classEl) classEl.textContent = `${classPrefix} ${intel.classification || 'ARCHIVE'}`;
            if (idEl) idEl.textContent = `${mission.id} // ${mission.title}`;
            if (headEl) headEl.textContent = intel.title || '';
            if (textEl) textEl.textContent = intel.snippet || '';
            modal.classList.add('open');
            if (window.soundEngine) window.soundEngine.playSelect();
        }
    }

    abortMission() {
        const t = (k, p) => window.t ? window.t(k, p) : k;
        if (confirm(t('hud.abortConfirm'))) {
            this.finishMission(false);
        }
    }
}

window.gameManager = new GameManager();

document.addEventListener('DOMContentLoaded', () => {
    window.gameManager.init();
});
