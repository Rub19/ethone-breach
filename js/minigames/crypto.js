/**
 * ETHONE: BREACH - Mini-Game 3: Cryptographic Matrix V7
 * Logic key reconstruction with i18n rule display.
 */
class CryptoGame {
    constructor() {
        this.container = null;
        this.onComplete = null;
        this.onFail = null;
        this.keyLength = 4;
        this.cipherType = 'parity';
        this.availableBlocks = [];
        this.selectedBlocks = [];
        this.solutionSet = [];
        this.targetRule = '';
        this.ruleHint = '';
    }

    start(container, config, onComplete, onFail) {
        this.container = container;
        this.onComplete = onComplete;
        this.onFail = onFail;
        this.keyLength = config.keyLength || 4;
        this.cipherType = config.cipherType || 'parity';
        this.selectedBlocks = [];

        this.generatePuzzle();
        this.render();
    }

    get targetRule() {
        const t = (k, p) => window.t ? window.t(k, p) : k;
        return t(`minigames.crypto.rules.${this.cipherType}`);
    }

    get ruleHint() {
        const t = (k, p) => window.t ? window.t(k, p) : k;
        return t(`minigames.crypto.hints.${this.cipherType}`);
    }

    generatePuzzle() {
        this.solutionSet = [];
        if (this.cipherType === 'parity') {
            const valid = ['A2', 'C4', 'E6', 'F1', 'B3', '77', '99', '28'];
            const invalid = ['A1', 'C3', 'E5', 'F2', 'B2', '76', '98', '27'];
            this.solutionSet = valid.slice(0, this.keyLength);
            const distractors = invalid.slice(0, 8 - this.keyLength);
            this.availableBlocks = [...this.solutionSet, ...distractors].sort(() => 0.5 - Math.random());

        } else if (this.cipherType === 'prefix') {
            const validPrefixes = ['7', 'A', 'F'];
            while (this.solutionSet.length < this.keyLength) {
                const p = validPrefixes[Math.floor(Math.random() * validPrefixes.length)];
                const s = Math.floor(Math.random() * 16).toString(16).toUpperCase();
                const str = `${p}${s}`;
                if (!this.solutionSet.includes(str)) this.solutionSet.push(str);
            }
            const invalidPrefixes = ['1', '2', '3', '4', '8', 'C'];
            const distractors = [];
            while (distractors.length < 8 - this.keyLength) {
                const p = invalidPrefixes[Math.floor(Math.random() * invalidPrefixes.length)];
                const s = Math.floor(Math.random() * 16).toString(16).toUpperCase();
                const str = `${p}${s}`;
                if (!distractors.includes(str) && !this.solutionSet.includes(str)) distractors.push(str);
            }
            this.availableBlocks = [...this.solutionSet, ...distractors].sort(() => 0.5 - Math.random());

        } else {
            const chars = '0123456789ABCDEF';
            while (this.solutionSet.length < this.keyLength) {
                const c1 = chars[Math.floor(Math.random() * chars.length)];
                const c2 = (Math.random() > 0.5 ? 'E' : 'B');
                const str = Math.random() > 0.5 ? `${c1}${c2}` : `${c2}${c1}`;
                if (!this.solutionSet.includes(str)) this.solutionSet.push(str);
            }
            const distractors = [];
            while (distractors.length < 8 - this.keyLength) {
                const filtered = '0123456789ACDF';
                const c1 = filtered[Math.floor(Math.random() * filtered.length)];
                const c2 = filtered[Math.floor(Math.random() * filtered.length)];
                const str = `${c1}${c2}`;
                if (!distractors.includes(str) && !this.solutionSet.includes(str)) distractors.push(str);
            }
            this.availableBlocks = [...this.solutionSet, ...distractors].sort(() => 0.5 - Math.random());
        }
    }

    render() {
        const t = (k, p) => window.t ? window.t(k, p) : k;

        this.container.innerHTML = `
            <div class="mg-crypto">
                <div class="mg-header">
                    <div class="mg-instruction">
                        ${t('minigames.crypto.instruction', { rule: this.targetRule })}
                    </div>
                    <div style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); margin-top: 4px;">
                        ${t('minigames.crypto.hint', { hint: this.ruleHint })}
                    </div>
                </div>

                <div class="crypto-key-buffer">
                    ${Array.from({ length: this.keyLength }).map((_, idx) => {
                        const item = this.selectedBlocks[idx];
                        return `
                            <button class="key-slot ${item ? 'filled' : 'empty'}" data-slot-idx="${idx}" title="${t('minigames.crypto.slotLabel', { idx: idx + 1 })}">
                                <span class="slot-idx">#${idx + 1}</span>
                                <span class="slot-val">${item || t('minigames.crypto.emptySlot')}</span>
                            </button>
                        `;
                    }).join('')}
                </div>

                <div class="crypto-grid-pool" id="crypto-pool">
                    ${this.availableBlocks.map((block, idx) => {
                        const isUsed = this.selectedBlocks.includes(block);
                        return `
                            <button class="crypto-chip ${isUsed ? 'used' : ''}" data-val="${block}" data-idx="${idx}" ${isUsed ? 'disabled' : ''}>
                                <span class="chip-hex">${block}</span>
                            </button>
                        `;
                    }).join('')}
                </div>

                <div class="crypto-controls">
                    <button class="btn btn-secondary" id="btn-crypto-clear">${t('minigames.crypto.btnClear')}</button>
                    <button class="btn btn-action" id="btn-crypto-submit" ${this.selectedBlocks.length === this.keyLength ? '' : 'disabled'}>
                        ${t('minigames.crypto.btnSubmit', { cur: this.selectedBlocks.length, total: this.keyLength })}
                    </button>
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        const poolButtons = this.container.querySelectorAll('.crypto-chip:not(.used)');
        poolButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const val = btn.getAttribute('data-val');
                if (this.selectedBlocks.length < this.keyLength && !this.selectedBlocks.includes(val)) {
                    this.selectedBlocks.push(val);
                    if (window.soundEngine) window.soundEngine.playClick();
                    this.render();
                }
            });
        });

        const slotButtons = this.container.querySelectorAll('.key-slot.filled');
        slotButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-slot-idx'));
                this.selectedBlocks.splice(idx, 1);
                if (window.soundEngine) window.soundEngine.playClick();
                this.render();
            });
        });

        const clearBtn = this.container.querySelector('#btn-crypto-clear');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.selectedBlocks = [];
                if (window.soundEngine) window.soundEngine.playClick();
                this.render();
            });
        }

        const submitBtn = this.container.querySelector('#btn-crypto-submit');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                this.validateKey();
            });
        }

        if (this.keyHandler) {
            window.removeEventListener('keydown', this.keyHandler);
        }

        this.keyHandler = (e) => {
            if (e.key >= '1' && e.key <= '8') {
                const idx = parseInt(e.key, 10) - 1;
                if (this.availableBlocks[idx]) {
                    const block = this.availableBlocks[idx];
                    if (!this.selectedBlocks.includes(block) && this.selectedBlocks.length < this.keyLength) {
                        this.selectedBlocks.push(block);
                        if (window.soundEngine) window.soundEngine.playClick();
                        this.render();
                    }
                }
            } else if (e.key === 'Backspace') {
                if (this.selectedBlocks.length > 0) {
                    this.selectedBlocks.pop();
                    if (window.soundEngine) window.soundEngine.playClick();
                    this.render();
                }
            } else if (e.key === 'Enter') {
                if (this.selectedBlocks.length === this.keyLength) {
                    this.validateKey();
                }
            }
        };
        window.addEventListener('keydown', this.keyHandler);
    }

    validateKey() {
        if (this.selectedBlocks.length !== this.keyLength) return;

        const isCorrect = this.selectedBlocks.every(b => this.solutionSet.includes(b));
        if (isCorrect) {
            if (window.soundEngine) window.soundEngine.playStageComplete();
            if (this.onComplete) this.onComplete(280);
        } else {
            if (window.soundEngine) window.soundEngine.playAlarm();
            if (window.gameManager) window.gameManager.penalizeTrace(15);
            this.selectedBlocks = [];
            this.render();
        }
    }

    applyCryptoWorm() {
        const invalidBlocks = this.availableBlocks.filter(b => !this.solutionSet.includes(b));
        const toRemove = invalidBlocks.slice(0, 2);
        this.availableBlocks = this.availableBlocks.filter(b => !toRemove.includes(b));
        this.selectedBlocks = this.selectedBlocks.filter(b => !toRemove.includes(b));
        this.render();
    }

    cleanup() {
        if (this.keyHandler) {
            window.removeEventListener('keydown', this.keyHandler);
            this.keyHandler = null;
        }
    }
}

window.CryptoGame = CryptoGame;
