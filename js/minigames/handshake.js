/**
 * ETHONE: BREACH - Mini-Game 1: System Handshake & Port Sync V7
 * Fine-tuned carrier wave alignment & parity port acknowledgement with i18n.
 */
class HandshakeGame {
    constructor() {
        this.container = null;
        this.onComplete = null;
        this.onFail = null;
        this.targetFreq = 140;
        this.currentFreq = 80;
        this.tolerance = 6;
        this.portsState = [];
        this.isLocked = false;
        this.animId = null;
        this.canvas = null;
        this.ctx = null;
        this.keyHandler = null;
    }

    start(container, config, onComplete, onFail) {
        this.container = container;
        this.onComplete = onComplete;
        this.onFail = onFail;
        this.targetFreq = config.targetFreq || 140;
        this.tolerance = config.tolerance || 6;
        const portCount = config.ports || 4;

        const offset = (Math.random() > 0.5 ? 1 : -1) * (30 + Math.random() * 40);
        this.currentFreq = Math.max(40, Math.min(320, this.targetFreq + offset));
        this.isLocked = false;

        this.portsState = [];
        const portNumbers = [22, 80, 443, 8080, 3306, 5432, 9092, 27017, 8443, 6379];
        const shuffled = [...portNumbers].sort(() => 0.5 - Math.random());
        for (let i = 0; i < portCount; i++) {
            const portNum = shuffled[i] || (1000 + i * 111);
            const checksum = Math.floor(20 + Math.random() * 80);
            const isTarget = checksum % 2 === 0;
            this.portsState.push({
                port: portNum,
                checksum: checksum,
                isTarget: isTarget,
                synced: false
            });
        }

        if (this.portsState.filter(p => p.isTarget).length < 2) {
            this.portsState[0].isTarget = true;
            this.portsState[1].isTarget = true;
        }

        this.render();
        this.initCanvas();
    }

    render() {
        const t = (k, p) => window.t ? window.t(k, p) : k;
        const targetStr = this.targetFreq.toFixed(1);
        const currentStr = this.currentFreq.toFixed(1);

        this.container.innerHTML = `
            <div class="mg-handshake">
                <div class="mg-header">
                    <div class="mg-instruction">
                        ${t('minigames.handshake.instruction', { target: targetStr, tol: this.tolerance })}
                    </div>
                    <div class="handshake-status-line" id="carrier-status-indicator" style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">
                        ${t('minigames.handshake.statusWaiting')}
                    </div>
                </div>

                <div class="handshake-scope-wrapper">
                    <canvas id="handshake-canvas" class="oscilloscope-canvas"></canvas>
                    <div class="scope-overlay">
                        <div class="scope-target-marker">${t('minigames.handshake.targetFreq', { freq: targetStr })}</div>
                        <div class="scope-lock-bar"><div class="lock-fill" id="carrier-lock-fill" style="width: 0%"></div></div>
                    </div>
                </div>

                <div class="handshake-controls">
                    <div class="freq-slider-header">
                        <span>${t('minigames.handshake.currentFreq', { freq: `<strong id="current-freq-val" style="color: var(--text-highlight);">${currentStr}</strong>` })}</span>
                        <div class="freq-adjust-buttons">
                            <button class="btn-freq-step" id="btn-step-down-large">-5</button>
                            <button class="btn-freq-step" id="btn-step-down">-1</button>
                            <button class="btn-freq-step" id="btn-step-up">+1</button>
                            <button class="btn-freq-step" id="btn-step-up-large">+5</button>
                        </div>
                    </div>
                    <input type="range" id="freq-slider" min="30" max="350" step="0.5" value="${this.currentFreq}" class="slider-cyber" aria-label="${t('minigames.handshake.frequencyTuning')}">
                </div>

                <div class="ports-grid" id="handshake-ports-grid">
                    ${this.portsState.map((p, idx) => {
                        const parityStr = p.checksum % 2 === 0 ? t('minigames.handshake.even') : t('minigames.handshake.odd');
                        return `
                            <button class="port-chip ${p.synced ? 'synced' : ''}" data-idx="${idx}" aria-label="${t('minigames.handshake.portId', { port: p.port })}">
                                <span class="port-id">${t('minigames.handshake.portId', { port: p.port })}</span>
                                <span class="port-sum">${t('minigames.handshake.portChecksum', { sum: p.checksum.toString(16).toUpperCase(), parity: parityStr })}</span>
                                <span class="port-state">${p.synced ? (t('minigames.handshake.portSynced') + ' ✓') : t('minigames.handshake.portPending')}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        const slider = this.container.querySelector('#freq-slider');
        if (slider) {
            slider.addEventListener('input', (e) => {
                this.updateFreq(parseFloat(e.target.value));
            });
        }

        const btnStepDown = this.container.querySelector('#btn-step-down');
        const btnStepUp = this.container.querySelector('#btn-step-up');
        const btnStepDownLarge = this.container.querySelector('#btn-step-down-large');
        const btnStepUpLarge = this.container.querySelector('#btn-step-up-large');

        if (btnStepDown) btnStepDown.addEventListener('click', () => {
            this.updateFreq(Math.max(30, this.currentFreq - 1));
            if (slider) slider.value = this.currentFreq;
        });
        if (btnStepUp) btnStepUp.addEventListener('click', () => {
            this.updateFreq(Math.min(350, this.currentFreq + 1));
            if (slider) slider.value = this.currentFreq;
        });
        if (btnStepDownLarge) btnStepDownLarge.addEventListener('click', () => {
            this.updateFreq(Math.max(30, this.currentFreq - 5));
            if (slider) slider.value = this.currentFreq;
        });
        if (btnStepUpLarge) btnStepUpLarge.addEventListener('click', () => {
            this.updateFreq(Math.min(350, this.currentFreq + 5));
            if (slider) slider.value = this.currentFreq;
        });

        const portButtons = this.container.querySelectorAll('.port-chip');
        portButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-idx'));
                this.handlePortClick(idx, btn);
            });
        });

        this.keyHandler = (e) => {
            if (e.key === 'ArrowLeft') {
                this.updateFreq(Math.max(30, this.currentFreq - (e.shiftKey ? 5 : 1)));
                if (slider) slider.value = this.currentFreq;
            } else if (e.key === 'ArrowRight') {
                this.updateFreq(Math.min(350, this.currentFreq + (e.shiftKey ? 5 : 1)));
                if (slider) slider.value = this.currentFreq;
            }
        };
        window.addEventListener('keydown', this.keyHandler);
    }

    updateFreq(newFreq) {
        this.currentFreq = newFreq;
        const valEl = this.container.querySelector('#current-freq-val');
        if (valEl) valEl.textContent = this.currentFreq.toFixed(1);
        if (window.soundEngine) window.soundEngine.playKeystroke();
        this.checkLock();
    }

    initCanvas() {
        this.canvas = this.container.querySelector('#handshake-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');

        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width || 600;
        this.canvas.height = rect.height || 170;

        let phase = 0;
        const animate = () => {
            if (!this.ctx || !this.canvas) return;
            const w = this.canvas.width;
            const h = this.canvas.height;
            const mid = h / 2;

            this.ctx.fillStyle = '#06070a';
            this.ctx.fillRect(0, 0, w, h);

            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
            this.ctx.lineWidth = 1;
            for (let x = 0; x < w; x += 40) {
                this.ctx.beginPath();
                this.ctx.moveTo(x, 0);
                this.ctx.lineTo(x, h);
                this.ctx.stroke();
            }
            for (let y = 0; y < h; y += 30) {
                this.ctx.beginPath();
                this.ctx.moveTo(0, y);
                this.ctx.lineTo(w, y);
                this.ctx.stroke();
            }

            // Target wave (dashed cyan)
            this.ctx.beginPath();
            this.ctx.setLineDash([4, 4]);
            this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
            this.ctx.lineWidth = 1.5;
            for (let x = 0; x < w; x++) {
                const y = mid + Math.sin(x * 0.035 + phase * 0.5) * 35;
                if (x === 0) this.ctx.moveTo(x, y);
                else this.ctx.lineTo(x, y);
            }
            this.ctx.stroke();
            this.ctx.setLineDash([]);

            // Current user carrier wave
            const freqRatio = this.currentFreq / this.targetFreq;
            const diff = Math.abs(this.currentFreq - this.targetFreq);
            const isLock = diff <= this.tolerance;

            this.ctx.beginPath();
            this.ctx.lineWidth = isLock ? 2.5 : 1.8;
            this.ctx.strokeStyle = isLock ? '#10b981' : (diff < 20 ? '#a855f7' : '#9ca3af');

            for (let x = 0; x < w; x++) {
                const y = mid + Math.sin(x * 0.035 * freqRatio + phase) * (35 * (1 + (freqRatio - 1) * 0.2));
                if (x === 0) this.ctx.moveTo(x, y);
                else this.ctx.lineTo(x, y);
            }
            this.ctx.stroke();

            phase += 0.04;
            this.animId = requestAnimationFrame(animate);
        };

        this.animId = requestAnimationFrame(animate);
        this.checkLock();
    }

    checkLock() {
        const diff = Math.abs(this.currentFreq - this.targetFreq);
        const maxOffset = 60;
        const lockRatio = Math.max(0, 1 - (diff / maxOffset));
        const fill = this.container.querySelector('#carrier-lock-fill');
        const indicator = this.container.querySelector('#carrier-status-indicator');
        const t = (k, p) => window.t ? window.t(k, p) : k;

        if (fill) {
            fill.style.width = `${Math.min(100, Math.floor(lockRatio * 100))}%`;
            fill.style.background = diff <= this.tolerance ? 'var(--status-success)' : 'var(--ethone-violet-light)';
        }

        if (diff <= this.tolerance) {
            if (!this.isLocked) {
                this.isLocked = true;
                if (indicator) {
                    indicator.textContent = t('minigames.handshake.statusAligned') + ' (100% LOCK) ✓';
                    indicator.style.color = 'var(--status-success)';
                }
                if (window.soundEngine) window.soundEngine.playSuccess();
            }
        } else {
            this.isLocked = false;
            if (indicator) {
                indicator.textContent = `${t('minigames.handshake.statusWaiting')} (${diff.toFixed(1)} MHz)`;
                indicator.style.color = 'var(--text-muted)';
            }
        }
    }

    handlePortClick(idx, btn) {
        const t = (k, p) => window.t ? window.t(k, p) : k;
        if (!this.isLocked) {
            if (window.soundEngine) window.soundEngine.playError();
            this.flashMessage(t('minigames.handshake.waitingLock'), 'warning');
            return;
        }

        const port = this.portsState[idx];
        if (port.synced) return;

        if (port.isTarget) {
            port.synced = true;
            btn.classList.add('synced');
            btn.querySelector('.port-state').textContent = t('minigames.handshake.portSynced') + ' ✓';
            if (window.soundEngine) window.soundEngine.playClick();

            const targetsRemaining = this.portsState.filter(p => p.isTarget && !p.synced);
            if (targetsRemaining.length === 0) {
                this.finishSuccess();
            }
        } else {
            if (window.soundEngine) window.soundEngine.playAlarm();
            btn.classList.add('port-error');
            setTimeout(() => btn.classList.remove('port-error'), 500);
            if (window.gameManager) window.gameManager.penalizeTrace(15);
            this.flashMessage(t('minigames.handshake.portError', { port: port.port }), 'error');
        }
    }

    flashMessage(msg, type) {
        let box = this.container.querySelector('.mg-flash-notice');
        if (!box) {
            box = document.createElement('div');
            box.className = `mg-flash-notice ${type}`;
            box.style.fontFamily = 'var(--font-mono)';
            box.style.fontSize = '0.78rem';
            box.style.marginTop = '6px';
            this.container.querySelector('.mg-header').appendChild(box);
        }
        box.style.color = type === 'error' ? 'var(--status-danger)' : 'var(--status-warning)';
        box.textContent = msg;
        setTimeout(() => { if (box) box.textContent = ''; }, 2200);
    }

    finishSuccess() {
        this.cleanup();
        if (window.soundEngine) window.soundEngine.playStageComplete();
        if (this.onComplete) this.onComplete(220);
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

window.HandshakeGame = HandshakeGame;
