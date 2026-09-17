/**
 * ETHONE: BREACH - Mini-Game 2: Firewall Bypass V7
 * Grid pathfinding, ICE avoidance, bonus caches, and keyboard accessibility with i18n.
 */
class FirewallGame {
    constructor() {
        this.container = null;
        this.onComplete = null;
        this.onFail = null;
        this.gridSize = 5;
        this.grid = [];
        this.currentPos = { r: 0, c: 0 };
        this.visited = [];
        this.bonusScore = 0;
        this.keyHandler = null;
    }

    start(container, config, onComplete, onFail) {
        this.container = container;
        this.onComplete = onComplete;
        this.onFail = onFail;
        this.gridSize = config.gridSize || 5;
        this.iceHazards = config.iceHazards || 3;
        this.bonusCaches = config.bonusCaches || 1;
        this.currentPos = { r: 0, c: 0 };
        this.visited = [{ r: 0, c: 0 }];
        this.bonusScore = 0;

        this.generateGrid();
        this.render();
        this.bindKeyboard();
    }

    generateGrid() {
        const n = this.gridSize;
        this.grid = [];
        for (let r = 0; r < n; r++) {
            this.grid[r] = [];
            for (let c = 0; c < n; c++) {
                this.grid[r][c] = {
                    type: 'safe',
                    label: `R${r + 1}:C${c + 1}`
                };
            }
        }

        this.grid[0][0].type = 'start';
        this.grid[n - 1][n - 1].type = 'target';

        const path = [{ r: 0, c: 0 }];
        let cr = 0, cc = 0;
        while (cr < n - 1 || cc < n - 1) {
            const canRight = cc < n - 1;
            const canDown = cr < n - 1;
            if (canRight && canDown) {
                if (Math.random() > 0.5) cc++;
                else cr++;
            } else if (canRight) {
                cc++;
            } else {
                cr++;
            }
            path.push({ r: cr, c: cc });
        }

        const pathSet = new Set(path.map(p => `${p.r},${p.c}`));

        let placedCaches = 0;
        while (placedCaches < this.bonusCaches) {
            const rr = Math.floor(Math.random() * n);
            const rc = Math.floor(Math.random() * n);
            if ((rr !== 0 || rc !== 0) && (rr !== n - 1 || rc !== n - 1) && this.grid[rr][rc].type === 'safe') {
                this.grid[rr][rc].type = 'cache';
                placedCaches++;
            }
        }

        let placedICE = 0;
        let attempts = 0;
        while (placedICE < this.iceHazards && attempts < 100) {
            attempts++;
            const rr = Math.floor(Math.random() * n);
            const rc = Math.floor(Math.random() * n);
            const key = `${rr},${rc}`;
            if (!pathSet.has(key) && this.grid[rr][rc].type === 'safe') {
                this.grid[rr][rc].type = 'ice';
                placedICE++;
            }
        }
    }

    render() {
        const n = this.gridSize;
        const t = (k, p) => window.t ? window.t(k, p) : k;

        this.container.innerHTML = `
            <div class="mg-firewall">
                <div class="mg-header">
                    <div class="mg-instruction">
                        ${t('minigames.firewall.instruction')}
                    </div>
                    <div class="firewall-status-bar">
                        <span>${t('minigames.firewall.posLine', { r: this.currentPos.r + 1, c: this.currentPos.c + 1 })}</span>
                        <span style="color: var(--status-warning);">${t('minigames.firewall.dataCaptured', { pts: this.bonusScore })}</span>
                    </div>
                </div>

                <div class="firewall-grid-container" style="--grid-size: ${n}" role="grid" aria-label="${t('minigames.firewall.gridAria')}">
                    ${this.renderGridHtml()}
                </div>

                <div class="firewall-legend">
                    <div class="legend-item"><span class="node-sample node-start"></span> ${t('minigames.firewall.legendStart')}</div>
                    <div class="legend-item"><span class="node-sample node-current"></span> ${t('minigames.firewall.legendCurrent')}</div>
                    <div class="legend-item"><span class="node-sample node-visited"></span> ${t('minigames.firewall.legendVisited')}</div>
                    <div class="legend-item"><span class="node-sample node-cache"></span> ${t('minigames.firewall.legendCache')}</div>
                    <div class="legend-item"><span class="node-sample node-ice"></span> ${t('minigames.firewall.legendIce')}</div>
                    <div class="legend-item"><span class="node-sample node-target"></span> ${t('minigames.firewall.legendTarget')}</div>
                </div>
            </div>
        `;

        this.bindCellClicks();
    }

    renderGridHtml() {
        const n = this.gridSize;
        const t = (k, p) => window.t ? window.t(k, p) : k;
        let html = '';
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const isCur = r === this.currentPos.r && c === this.currentPos.c;
                const isVisited = this.visited.some(v => v.r === r && v.c === c);
                const isAdjacent = Math.abs(r - this.currentPos.r) + Math.abs(c - this.currentPos.c) === 1;
                const cell = this.grid[r][c];

                let typeClass = cell.type;
                if (isCur) typeClass = 'current';
                else if (isVisited && cell.type !== 'target') typeClass = 'visited';

                let icon = '';
                if (isCur) icon = '◆';
                else if (cell.type === 'start') icon = 'IN';
                else if (cell.type === 'target') icon = 'CORE';
                else if (cell.type === 'ice' && (isVisited || isAdjacent)) icon = '✕';
                else if (cell.type === 'cache') icon = '+DATA';

                html += `
                    <button class="grid-cell ${typeClass} ${isAdjacent ? 'adjacent' : ''}" 
                            data-r="${r}" data-c="${c}"
                            aria-label="${t('minigames.firewall.posLine', { r: r + 1, c: c + 1 })}">
                        <span class="cell-icon">${icon}</span>
                    </button>
                `;
            }
        }
        return html;
    }

    bindCellClicks() {
        const cells = this.container.querySelectorAll('.grid-cell');
        cells.forEach(btn => {
            btn.addEventListener('click', () => {
                const r = parseInt(btn.getAttribute('data-r'));
                const c = parseInt(btn.getAttribute('data-c'));
                this.tryMove(r, c);
            });
        });
    }

    bindKeyboard() {
        this.keyHandler = (e) => {
            let tr = this.currentPos.r;
            let tc = this.currentPos.c;
            if (e.key === 'ArrowUp' || e.key === 'z' || e.key === 'w') tr--;
            else if (e.key === 'ArrowDown' || e.key === 's') tr++;
            else if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'a') tc--;
            else if (e.key === 'ArrowRight' || e.key === 'd') tc++;
            else return;

            e.preventDefault();
            this.tryMove(tr, tc);
        };
        window.addEventListener('keydown', this.keyHandler);
    }

    tryMove(r, c) {
        const n = this.gridSize;
        if (r < 0 || r >= n || c < 0 || c >= n) return;

        const dist = Math.abs(r - this.currentPos.r) + Math.abs(c - this.currentPos.c);
        if (dist !== 1) return;

        const targetCell = this.grid[r][c];

        if (targetCell.type === 'ice') {
            if (window.soundEngine) window.soundEngine.playAlarm();
            if (window.gameManager) window.gameManager.penalizeTrace(20);
            this.currentPos = { r, c };
            this.visited.push({ r, c });
            targetCell.type = 'visited';
            this.render();
            return;
        }

        if (targetCell.type === 'cache') {
            this.bonusScore += 150;
            targetCell.type = 'safe';
            if (window.soundEngine) window.soundEngine.playSuccess();
        } else {
            if (window.soundEngine) window.soundEngine.playClick();
        }

        this.currentPos = { r, c };
        if (!this.visited.some(v => v.r === r && v.c === c)) {
            this.visited.push({ r, c });
        }

        this.render();

        if (r === n - 1 && c === n - 1) {
            this.finishSuccess();
        }
    }

    neutralizeIce() {
        let cleared = 0;
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                if (this.grid[r][c].type === 'ice') {
                    this.grid[r][c].type = 'safe';
                    cleared++;
                }
            }
        }
        this.render();
    }

    finishSuccess() {
        this.cleanup();
        if (window.soundEngine) window.soundEngine.playStageComplete();
        if (this.onComplete) this.onComplete(250 + this.bonusScore);
    }

    cleanup() {
        if (this.keyHandler) {
            window.removeEventListener('keydown', this.keyHandler);
            this.keyHandler = null;
        }
    }
}

window.FirewallGame = FirewallGame;
