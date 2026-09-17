/**
 * ETHONE: BREACH - Mini-Game 6: Data Extraction V7
 * Real-time cursor timing, packet accumulation, and telemetry buffer flush with i18n.
 */
class ExtractionGame {
    constructor() {
        this.container = null;
        this.onComplete = null;
        this.onFail = null;
        this.progress = 0;
        this.targetProgress = 100;
        this.cursorPos = 0;
        this.cursorSpeed = 1.6;
        this.cursorDir = 1;
        this.sweetSpotStart = 40;
        this.sweetSpotWidth = 22;
        this.animId = null;
        this.keyHandler = null;
    }

    start(container, config, onComplete, onFail) {
        this.container = container;
        this.onComplete = onComplete;
        this.onFail = onFail;
        this.progress = 0;
        this.targetProgress = config.dataTarget || 100;
        this.cursorSpeed = (config.windowSpeed || 1.0) * 1.5;
        this.cursorPos = 0;
        this.cursorDir = 1;

        this.sweetSpotWidth = Math.max(14, 25 - Math.floor(Math.random() * 8));
        this.sweetSpotStart = Math.floor(25 + Math.random() * (60 - this.sweetSpotWidth));

        this.render();
        this.startOscillator();
    }

    render() {
        const t = (k, p) => window.t ? window.t(k, p) : k;

        this.container.innerHTML = `
            <div class="mg-extraction">
                <div class="mg-header">
                    <div class="mg-instruction">
                        ${t('manual.s6Body')}
                    </div>
                </div>

                <div class="extraction-progress-container">
                    <div class="ext-label">${t('minigames.extraction.archiveProgress')}</div>
                    <div class="ext-bar"><div class="ext-bar-fill" id="extraction-overall-fill" style="width: 0%"></div></div>
                </div>

                <div class="data-stream-track">
                    <div class="sweet-spot-zone" id="ext-sweet-spot" style="left: ${this.sweetSpotStart}%; width: ${this.sweetSpotWidth}%">
                        <div class="sweet-spot-critical" title="${t('minigames.extraction.sweetSpotTitle')}"></div>
                        <span class="spot-label">${t('minigames.extraction.bufferLabel')}</span>
                    </div>
                    <div class="stream-cursor" id="ext-stream-cursor" style="left: 0%"></div>
                </div>

                <div class="extraction-terminal-log" id="ext-log">
                    <div class="log-line">${t('minigames.extraction.logInit')}</div>
                    <div class="log-line">${t('minigames.extraction.logWait')}</div>
                </div>

                <div class="extraction-action-wrapper" style="display: flex; justify-content: center; margin-top: 6px;">
                    <button class="btn btn-action" id="btn-extract-trigger" style="padding: 14px 28px; font-size: 1.05rem; width: 100%; max-width: 420px;">
                        ${t('minigames.extraction.btnTrigger')}
                    </button>
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        const btn = this.container.querySelector('#btn-extract-trigger');
        if (btn) {
            btn.addEventListener('click', () => this.handleTrigger());
        }

        this.keyHandler = (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.handleTrigger();
            }
        };
        window.addEventListener('keydown', this.keyHandler);
    }

    startOscillator() {
        const step = () => {
            this.cursorPos += this.cursorSpeed * this.cursorDir;
            if (this.cursorPos >= 100) {
                this.cursorPos = 100;
                this.cursorDir = -1;
            } else if (this.cursorPos <= 0) {
                this.cursorPos = 0;
                this.cursorDir = 1;
            }

            const cursorEl = this.container ? this.container.querySelector('#ext-stream-cursor') : null;
            if (cursorEl) {
                cursorEl.style.left = `${this.cursorPos}%`;
            }

            this.animId = requestAnimationFrame(step);
        };

        this.animId = requestAnimationFrame(step);
    }

    handleTrigger() {
        const inZone = this.cursorPos >= this.sweetSpotStart && this.cursorPos <= (this.sweetSpotStart + this.sweetSpotWidth);
        const center = this.sweetSpotStart + (this.sweetSpotWidth / 2);
        const isCritical = inZone && Math.abs(this.cursorPos - center) < (this.sweetSpotWidth * 0.25);

        const log = this.container.querySelector('#ext-log');
        const fill = this.container.querySelector('#extraction-overall-fill');

        if (inZone) {
            const increment = isCritical ? 34 : 22;
            this.progress = Math.min(this.targetProgress, this.progress + increment);

            const t = (k, p) => window.t ? window.t(k, p) : k;
            if (isCritical) {
                if (window.soundEngine) window.soundEngine.playSuccess();
                this.addLog(log, t('minigames.extraction.logCritical', { pts: increment }), 'text-neon-green');
            } else {
                if (window.soundEngine) window.soundEngine.playClick();
                this.addLog(log, t('minigames.extraction.logHit', { pts: increment }), 'text-highlight');
            }

            // Move sweet spot slightly for realism
            this.sweetSpotStart = Math.floor(15 + Math.random() * (75 - this.sweetSpotWidth));
            const spotEl = this.container.querySelector('#ext-sweet-spot');
            if (spotEl) {
                spotEl.style.left = `${this.sweetSpotStart}%`;
            }

        } else {
            const t = (k, p) => window.t ? window.t(k, p) : k;
            if (window.soundEngine) window.soundEngine.playAlarm();
            if (window.gameManager) window.gameManager.penalizeTrace(12);
            this.addLog(log, t('minigames.extraction.logMiss'), 'text-danger');
        }

        if (fill) {
            const pct = Math.min(100, Math.floor((this.progress / this.targetProgress) * 100));
            fill.style.width = `${pct}%`;
        }

        if (this.progress >= this.targetProgress) {
            this.finishSuccess();
        }
    }

    addLog(logEl, text, colorClass) {
        if (!logEl) return;
        const line = document.createElement('div');
        line.className = `log-line ${colorClass || ''}`;
        line.textContent = text;
        logEl.appendChild(line);
        logEl.scrollTop = logEl.scrollHeight;
    }

    finishSuccess() {
        this.cleanup();
        if (window.soundEngine) window.soundEngine.playStageComplete();
        if (this.onComplete) this.onComplete(320);
    }

    cleanup() {
        if (this.animId) {
            cancelAnimationFrame(this.animId);
            this.animId = null;
        }
        if (this.keyHandler) {
            window.removeEventListener('keydown', this.keyHandler);
            this.keyHandler = null;
        }
    }
}

window.ExtractionGame = ExtractionGame;
