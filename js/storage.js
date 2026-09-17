/**
 * ETHONE: BREACH - Storage and State Persistence V7
 * Handles profile saving, stats tracking, inventory, daily challenge, and settings via localStorage.
 */
class StorageManager {
    constructor() {
        this.STORAGE_KEY = 'ETHONE_BREACH_DATA_V1';
        this.defaultData = {
            profile: {
                handle: 'CYBER-OPERATOR // 7749',
                level: 1,
                xp: 0,
                xpNeeded: 1000,
                credits: 500,
                rating: 'INITIATE',
                ratingKey: 'initiate',
                activeTheme: 'theme-violet',
                unlockedThemes: ['theme-violet'],
                activeTitle: 'OPERATOR',
                unlockedTitles: ['OPERATOR']
            },
            stats: {
                missionsAttempted: 0,
                missionsCompleted: 0,
                missionsFailed: 0,
                miniGamesSolved: 0,
                totalScore: 0,
                highestScore: 0,
                highestCombo: 1,
                sRankCount: 0,
                sPlusRankCount: 0,
                perfectMissionsCount: 0,
                endlessBestDepth: 0,
                endlessBestScore: 0,
                scoreAttackBestScore: 0,
                totalTimeSpent: 0,
                exploitsUsed: 0,
                dailyCompletedCount: 0,
                dailyStreak: 0,
                dailyLastStreakDate: ''
            },
            inventory: {
                overclock: 1,
                icebreaker: 1,
                cryptoworm: 1,
                packetsniffer: 1,
                empburst: 0
            },
            daily: {
                lastDate: '',
                completed: false,
                bestScore: 0,
                streak: 0
            },
            unlockedMissions: ['M01'],
            completedMissions: {},
            unlockedIntel: [],
            achievements: [],
            settings: {
                sfx: true,
                music: true,
                scanlines: false,
                language: 'fr'
            }
        };
        this.data = this.load();
        if (this.data && this.data.profile && !this.data.profile.ratingKey) {
            this.updateRating();
        }
    }

    load() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                return {
                    profile: { ...this.defaultData.profile, ...(parsed.profile || {}) },
                    stats: { ...this.defaultData.stats, ...(parsed.stats || {}) },
                    inventory: { ...this.defaultData.inventory, ...(parsed.inventory || {}) },
                    daily: { ...this.defaultData.daily, ...(parsed.daily || {}) },
                    unlockedMissions: Array.isArray(parsed.unlockedMissions) && parsed.unlockedMissions.length > 0 ? parsed.unlockedMissions : ['M01'],
                    completedMissions: parsed.completedMissions || {},
                    unlockedIntel: Array.isArray(parsed.unlockedIntel) ? parsed.unlockedIntel : [],
                    achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
                    settings: { ...this.defaultData.settings, ...(parsed.settings || {}) }
                };
            }
        } catch (e) {
            console.error('Failed to load ETHONE save data:', e);
        }
        return JSON.parse(JSON.stringify(this.defaultData));
    }

    save() {
        try {
            // Sanitize numerical fields before saving
            this.sanitizeData();
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
        } catch (e) {
            console.error('Failed to write ETHONE save data:', e);
        }
    }

    sanitizeData() {
        const sanitizeNumber = (val, fallback = 0) => {
            if (typeof val !== 'number' || isNaN(val) || !isFinite(val)) return fallback;
            return Math.max(0, Math.floor(val));
        };

        this.data.profile.level = Math.max(1, sanitizeNumber(this.data.profile.level, 1));
        this.data.profile.xp = sanitizeNumber(this.data.profile.xp, 0);
        this.data.profile.xpNeeded = Math.max(500, sanitizeNumber(this.data.profile.xpNeeded, 1000));
        this.data.profile.credits = sanitizeNumber(this.data.profile.credits, 500);

        this.data.stats.totalScore = sanitizeNumber(this.data.stats.totalScore, 0);
        this.data.stats.highestScore = sanitizeNumber(this.data.stats.highestScore, 0);
        this.data.stats.highestCombo = Math.max(1, sanitizeNumber(this.data.stats.highestCombo, 1));
    }

    reset() {
        const preservedSettings = (this.data && this.data.settings) ? { ...this.data.settings } : null;
        try {
            localStorage.removeItem(this.STORAGE_KEY);
        } catch (e) {}
        this.data = JSON.parse(JSON.stringify(this.defaultData));
        if (preservedSettings) {
            this.data.settings = preservedSettings;
        }
        this.save();
        return this.data;
    }

    addXP(amount) {
        amount = Math.max(0, Math.floor(amount || 0));
        this.data.profile.xp += amount;
        let leveledUp = false;
        while (this.data.profile.xp >= this.data.profile.xpNeeded) {
            this.data.profile.xp -= this.data.profile.xpNeeded;
            this.data.profile.level += 1;
            this.data.profile.xpNeeded = Math.floor(1000 * Math.pow(1.2, this.data.profile.level - 1));
            // Bonus credits upon level up
            this.data.profile.credits += 250 * this.data.profile.level;
            leveledUp = true;
        }
        this.updateRating();
        this.save();
        return { leveledUp, newLevel: this.data.profile.level, currentXP: this.data.profile.xp, xpNeeded: this.data.profile.xpNeeded };
    }

    updateRating() {
        const lvl = this.data.profile.level;
        if (lvl >= 20) {
            this.data.profile.ratingKey = 'legend';
            this.data.profile.rating = 'LEGENDARY GHOST';
        } else if (lvl >= 15) {
            this.data.profile.ratingKey = 'architect';
            this.data.profile.rating = 'CYBER ARCHITECT';
        } else if (lvl >= 10) {
            this.data.profile.ratingKey = 'elite';
            this.data.profile.rating = 'NETRUNNER ELITE';
        } else if (lvl >= 7) {
            this.data.profile.ratingKey = 'intruder';
            this.data.profile.rating = 'SYSTEM INTRUDER';
        } else if (lvl >= 4) {
            this.data.profile.ratingKey = 'analyst';
            this.data.profile.rating = 'SECURITY ANALYST';
        } else {
            this.data.profile.ratingKey = 'initiate';
            this.data.profile.rating = 'INITIATE SCRIPT';
        }
    }

    addCredits(amount) {
        amount = Math.floor(amount || 0);
        this.data.profile.credits = Math.max(0, this.data.profile.credits + amount);
        this.save();
        return this.data.profile.credits;
    }

    useExploit(exploitId) {
        if (this.data.inventory[exploitId] && this.data.inventory[exploitId] > 0) {
            this.data.inventory[exploitId]--;
            this.data.stats.exploitsUsed++;
            this.save();
            return true;
        }
        return false;
    }

    buyExploit(exploitId, price) {
        if (this.data.profile.credits >= price) {
            this.data.profile.credits -= price;
            this.data.inventory[exploitId] = (this.data.inventory[exploitId] || 0) + 1;
            this.save();
            return true;
        }
        return false;
    }

    recordMissionResult(missionId, score, rank, timeSpent, accuracy = 100, maxCombo = 1, secondaryCompleted = false, nextMissionId = null) {
        score = Math.max(0, Math.floor(score || 0));
        timeSpent = Math.max(1, Math.floor(timeSpent || 0));
        accuracy = Math.min(100, Math.max(0, Math.floor(accuracy || 0)));
        maxCombo = Math.max(1, Math.floor(maxCombo || 1));

        this.data.stats.missionsAttempted++;
        this.data.stats.missionsCompleted++;
        this.data.stats.totalScore += score;
        this.data.stats.totalTimeSpent += timeSpent;
        if (score > this.data.stats.highestScore) {
            this.data.stats.highestScore = score;
        }
        if (maxCombo > this.data.stats.highestCombo) {
            this.data.stats.highestCombo = maxCombo;
        }
        if (rank === 'S+') {
            this.data.stats.sPlusRankCount = (this.data.stats.sPlusRankCount || 0) + 1;
            this.data.stats.sRankCount++;
        } else if (rank === 'S') {
            this.data.stats.sRankCount++;
        }
        if (accuracy === 100) {
            this.data.stats.perfectMissionsCount = (this.data.stats.perfectMissionsCount || 0) + 1;
        }

        const existing = this.data.completedMissions[missionId] || {};
        const previousBestScore = existing.score || 0;
        const previousBestTime = existing.timeSpent || 0;
        const isNewBestScore = score > previousBestScore;
        const isNewBestTime = !previousBestTime || timeSpent < previousBestTime;
        const rankWeights = { 'D': 1, 'C': 2, 'B': 3, 'A': 4, 'S': 5, 'S+': 6 };
        const isNewBestRank = (rankWeights[rank] || 0) > (rankWeights[existing.rank] || 0);
        const isPersonalRecord = isNewBestScore || isNewBestTime || isNewBestRank;
        const scoreDelta = score - previousBestScore;
        const timeDelta = previousBestTime ? (previousBestTime - timeSpent) : 0;

        this.data.completedMissions[missionId] = {
            score: Math.max(score, previousBestScore),
            rank: isNewBestRank ? rank : (existing.rank || rank || 'C'),
            lastRank: rank,
            timeSpent: isNewBestTime ? timeSpent : (existing.timeSpent || timeSpent),
            accuracy: Math.max(accuracy, existing.accuracy || 0),
            maxCombo: Math.max(maxCombo, existing.maxCombo || 1),
            secondaryCompleted: !!(secondaryCompleted || existing.secondaryCompleted),
            date: new Date().toISOString()
        };

        if (nextMissionId && !this.data.unlockedMissions.includes(nextMissionId)) {
            this.data.unlockedMissions.push(nextMissionId);
        }

        this.save();
        return {
            isPersonalRecord,
            isNewBestScore,
            isNewBestTime,
            isNewBestRank,
            previousBestScore,
            currentScore: score,
            scoreDelta,
            previousBestTime,
            currentTime: timeSpent,
            timeDelta
        };
    }

    recordDailyResult(score) {
        score = Math.max(0, Math.floor(score || 0));
        const today = new Date().toISOString().split('T')[0];
        
        // Streak calculation
        const lastDate = this.data.stats.dailyLastStreakDate || '';
        if (lastDate) {
            const lastMs = new Date(lastDate).getTime();
            const todayMs = new Date(today).getTime();
            const diffDays = Math.round((todayMs - lastMs) / (1000 * 60 * 60 * 24));
            if (diffDays === 1) {
                this.data.stats.dailyStreak = (this.data.stats.dailyStreak || 0) + 1;
            } else if (diffDays === 0) {
                // already played today
            } else {
                this.data.stats.dailyStreak = 1;
            }
        } else {
            this.data.stats.dailyStreak = 1;
        }

        this.data.stats.dailyLastStreakDate = today;
        this.data.daily.lastDate = today;
        this.data.daily.completed = true;
        this.data.daily.streak = this.data.stats.dailyStreak;

        const previous = this.data.daily.bestScore || 0;
        const isNewBestScore = score > previous;
        const scoreDelta = score - previous;
        if (isNewBestScore) {
            this.data.daily.bestScore = score;
        }
        this.data.stats.dailyCompletedCount = (this.data.stats.dailyCompletedCount || 0) + 1;
        this.save();
        return {
            isNewBestScore,
            isPersonalRecord: isNewBestScore,
            previousBestScore: previous,
            currentScore: score,
            scoreDelta,
            streak: this.data.stats.dailyStreak
        };
    }

    recordEndlessResult(depth, score) {
        depth = Math.max(0, Math.floor(depth || 0));
        score = Math.max(0, Math.floor(score || 0));

        const prevDepth = this.data.stats.endlessBestDepth || 0;
        const prevScore = this.data.stats.endlessBestScore || 0;
        const isNewDepthRecord = depth > prevDepth;
        const isNewScoreRecord = score > prevScore;

        if (isNewDepthRecord) {
            this.data.stats.endlessBestDepth = depth;
        }
        if (isNewScoreRecord) {
            this.data.stats.endlessBestScore = score;
        }

        this.save();
        return {
            isNewDepthRecord,
            isNewScoreRecord,
            previousBestDepth: prevDepth,
            currentDepth: depth,
            previousBestScore: prevScore,
            currentScore: score,
            scoreDelta: score - prevScore
        };
    }

    recordScoreAttackResult(score) {
        score = Math.max(0, Math.floor(score || 0));
        const previous = this.data.stats.scoreAttackBestScore || 0;
        const isNewRecord = score > previous;
        const scoreDelta = score - previous;
        if (isNewRecord) {
            this.data.stats.scoreAttackBestScore = score;
        }
        this.save();
        return {
            isNewRecord,
            isPersonalRecord: isNewRecord,
            previousBestScore: previous,
            currentScore: score,
            scoreDelta
        };
    }

    setTheme(themeId) {
        if (!this.data.profile.unlockedThemes) this.data.profile.unlockedThemes = ['theme-violet'];
        if (this.data.profile.unlockedThemes.includes(themeId)) {
            this.data.profile.activeTheme = themeId;
            this.save();
            this.applyTheme();
            return true;
        }
        return false;
    }

    unlockTheme(themeId, price = 0) {
        if (!this.data.profile.unlockedThemes) this.data.profile.unlockedThemes = ['theme-violet'];
        if (this.data.profile.unlockedThemes.includes(themeId)) return true;
        if (this.data.profile.credits >= price) {
            this.data.profile.credits -= price;
            this.data.profile.unlockedThemes.push(themeId);
            this.save();
            return true;
        }
        return false;
    }

    applyTheme() {
        if (typeof document === 'undefined') return;
        const theme = this.data.profile.activeTheme || 'theme-violet';
        document.body.classList.remove('theme-violet', 'theme-cyan', 'theme-amber', 'theme-emerald');
        document.body.classList.add(theme);
    }

    setTitle(titleText) {
        if (!this.data.profile.unlockedTitles) this.data.profile.unlockedTitles = ['OPERATOR'];
        if (this.data.profile.unlockedTitles.includes(titleText)) {
            this.data.profile.activeTitle = titleText;
            this.save();
            return true;
        }
        return false;
    }

    unlockTitle(titleText, price = 0) {
        if (!this.data.profile.unlockedTitles) this.data.profile.unlockedTitles = ['OPERATOR'];
        if (this.data.profile.unlockedTitles.includes(titleText)) return true;
        if (this.data.profile.credits >= price) {
            this.data.profile.credits -= price;
            this.data.profile.unlockedTitles.push(titleText);
            this.save();
            return true;
        }
        return false;
    }

    setLanguage(lang) {
        if (!this.data.settings) this.data.settings = {};
        this.data.settings.language = (lang === 'en') ? 'en' : 'fr';
        this.save();
    }

    recordMissionFailure() {
        this.data.stats.missionsAttempted++;
        this.data.stats.missionsFailed++;
        this.save();
    }

    unlockAchievement(achId) {
        if (!this.data.achievements.includes(achId)) {
            this.data.achievements.push(achId);
            this.save();
            return true;
        }
        return false;
    }

    unlockIntel(missionId) {
        if (!Array.isArray(this.data.unlockedIntel)) {
            this.data.unlockedIntel = [];
        }
        if (!this.data.unlockedIntel.includes(missionId)) {
            this.data.unlockedIntel.push(missionId);
            this.save();
            return true;
        }
        return false;
    }
}

window.storageManager = new StorageManager();
