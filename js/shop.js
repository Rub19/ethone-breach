/**
 * ETHONE: BREACH - Black Market & Operator Arsenal V7
 * Fully internationalized cyber-tools catalog, terminal themes, and operator titles.
 */
const EXPLOITS_CATALOG = [
    {
        id: 'overclock',
        cost: 250,
        icon: '⚡',
        get name() { return window.t ? window.t('catalog.exploits.overclock.name') : 'Relais Overclock'; },
        get desc() { return window.t ? window.t('catalog.exploits.overclock.desc') : 'Accorde +15 secondes supplémentaires au compte à rebours de l\'opération.'; }
    },
    {
        id: 'icebreaker',
        cost: 350,
        icon: '🧊',
        get name() { return window.t ? window.t('catalog.exploits.icebreaker.name') : 'Sonde de découplage'; },
        get desc() { return window.t ? window.t('catalog.exploits.icebreaker.desc') : 'Neutralise un piège actif dans les matrices de pare-feu.'; }
    },
    {
        id: 'cryptoworm',
        cost: 300,
        icon: '🐛',
        get name() { return window.t ? window.t('catalog.exploits.cryptoworm.name') : 'Analyseur heuristique'; },
        get desc() { return window.t ? window.t('catalog.exploits.cryptoworm.desc') : 'Écarte les clés invalides dans les matrices cryptographiques.'; }
    },
    {
        id: 'packetsniffer',
        cost: 400,
        icon: '📡',
        get name() { return window.t ? window.t('catalog.exploits.packetsniffer.name') : 'Moniteur passif'; },
        get desc() { return window.t ? window.t('catalog.exploits.packetsniffer.desc') : 'Augmente de 50% les gains d\'expérience et de crédits pour la mission en cours.'; }
    },
    {
        id: 'empburst',
        cost: 500,
        icon: '💥',
        get name() { return window.t ? window.t('catalog.exploits.empburst.name') : 'Purgeur de signaux'; },
        get desc() { return window.t ? window.t('catalog.exploits.empburst.desc') : 'Réinitialise immédiatement la jauge de détection locale à 0%.'; }
    }
];

const THEMES_CATALOG = [
    {
        id: 'theme-violet',
        key: 'violet',
        cost: 0,
        icon: '🟣',
        colorPreview: '#a855f7',
        get name() { return window.t ? window.t('catalog.themes.violet.name') : 'Graphite // Violet'; },
        get desc() { return window.t ? window.t('catalog.themes.violet.desc') : 'Nuances sombres soulignées d\'un violet sobre.'; }
    },
    {
        id: 'theme-cyan',
        key: 'cyan',
        cost: 800,
        icon: '🔷',
        colorPreview: '#00f0ff',
        get name() { return window.t ? window.t('catalog.themes.cyan.name') : 'Matrice Cyan // Froid'; },
        get desc() { return window.t ? window.t('catalog.themes.cyan.desc') : 'Teintes bleutées rappelant les consoles télécoms.'; }
    },
    {
        id: 'theme-amber',
        key: 'amber',
        cost: 1200,
        icon: '🔶',
        colorPreview: '#ffb703',
        get name() { return window.t ? window.t('catalog.themes.amber.name') : 'Terminal Ambre // Industriel'; },
        get desc() { return window.t ? window.t('catalog.themes.amber.desc') : 'Filtre ambré inspiré des moniteurs à phosphore.'; }
    },
    {
        id: 'theme-emerald',
        key: 'emerald',
        cost: 1500,
        icon: '🟢',
        colorPreview: '#00ff66',
        get name() { return window.t ? window.t('catalog.themes.emerald.name') : 'Protocole Vert // Tactique'; },
        get desc() { return window.t ? window.t('catalog.themes.emerald.desc') : 'Éclairage vert feutré évoquant les équipements réseau.'; }
    }
];

const TITLES_CATALOG = [
    {
        id: 'OPERATOR',
        key: 'operator',
        cost: 0,
        icon: '⚡',
        get name() { return window.t ? window.t('catalog.titles.operator.name') : 'Opérateur'; },
        get desc() { return window.t ? window.t('catalog.titles.operator.desc') : 'Profil de base attribué à toute session active.'; }
    },
    {
        id: 'GHOST_RUNNER',
        key: 'ghostRunner',
        cost: 500,
        icon: '👻',
        get name() { return window.t ? window.t('catalog.titles.ghostRunner.name') : 'Agent de liaison'; },
        get desc() { return window.t ? window.t('catalog.titles.ghostRunner.desc') : 'Attribué pour les incursions rapides sans éveil des sentinelles.'; }
    },
    {
        id: 'CIPHER_SHADOW',
        key: 'cipherShadow',
        cost: 1000,
        icon: '🗝️',
        get name() { return window.t ? window.t('catalog.titles.cipherShadow.name') : 'Analyste système'; },
        get desc() { return window.t ? window.t('catalog.titles.cipherShadow.desc') : 'Spécialiste de la recomposition de tables logiques complexes.'; }
    },
    {
        id: 'APEX_ZERO',
        key: 'apexZero',
        cost: 2500,
        icon: '👑',
        get name() { return window.t ? window.t('catalog.titles.apexZero.name') : 'Auditeur autonome'; },
        get desc() { return window.t ? window.t('catalog.titles.apexZero.desc') : 'Réservé aux opérateurs ayant cartographié les sous-réseaux profonds.'; }
    }
];

class ShopManager {
    constructor() {
        this.catalog = EXPLOITS_CATALOG;
        this.themes = THEMES_CATALOG;
        this.titles = TITLES_CATALOG;
        this.currentTab = 'arsenal';
    }

    setTab(tabName) {
        this.currentTab = tabName;
        document.querySelectorAll('.shop-tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });
        this.renderShop();
    }

    renderShop() {
        const grid = document.getElementById('shop-grid');
        const creditsDisplay = document.getElementById('shop-credits-val');
        if (!grid) return;

        const profile = window.storageManager.data.profile;
        const inventory = window.storageManager.data.inventory;

        if (creditsDisplay) {
            creditsDisplay.textContent = window.i18nManager.formatNumber(profile.credits);
        }

        const t = (k, p) => window.t ? window.t(k, p) : k;

        if (this.currentTab === 'arsenal') {
            grid.innerHTML = this.catalog.map(item => {
                const count = inventory[item.id] || 0;
                const canAfford = profile.credits >= item.cost;
                return `
                    <div class="shop-card">
                        <div class="shop-card-icon">${item.icon}</div>
                        <div class="shop-card-body">
                            <div class="shop-item-header">
                                <span class="shop-item-name">${item.name}</span>
                                <span class="shop-item-owned">${t('shop.inStockLabel', { count })}</span>
                            </div>
                            <p class="shop-item-desc">${item.desc}</p>
                            <div class="shop-item-footer">
                                <span class="shop-item-price">${t('shop.costLabel', { cost: item.cost })}</span>
                                <button class="btn btn-action ${canAfford ? '' : 'btn-disabled'}" 
                                        onclick="window.shopManager.buy('${item.id}', ${item.cost})"
                                        ${canAfford ? '' : 'disabled'}>
                                    ${t('shop.btnBuy')}
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } else if (this.currentTab === 'themes') {
            const unlockedThemes = profile.unlockedThemes || ['theme-violet'];
            const activeTheme = profile.activeTheme || 'theme-violet';
            grid.innerHTML = this.themes.map(th => {
                const isUnlocked = unlockedThemes.includes(th.id);
                const isActive = activeTheme === th.id;
                const canAfford = profile.credits >= th.cost;
                const statusText = isActive ? t('shop.activeLabel') : (isUnlocked ? t('shop.acquiredLabel') : t('shop.lockedLabel'));
                return `
                    <div class="shop-card ${isActive ? 'item-active' : ''}">
                        <div class="shop-card-icon" style="color: ${th.colorPreview}; text-shadow: 0 0 10px ${th.colorPreview};">${th.icon}</div>
                        <div class="shop-card-body">
                            <div class="shop-item-header">
                                <span class="shop-item-name">${th.name}</span>
                                <span class="shop-item-owned" style="color:${th.colorPreview}; font-weight:bold;">${statusText}</span>
                            </div>
                            <p class="shop-item-desc">${th.desc}</p>
                            <div class="shop-item-footer">
                                <span class="shop-item-price">${isUnlocked ? t('shop.acquiredLabel') : t('shop.costLabel', { cost: th.cost })}</span>
                                ${isActive ? `
                                    <button class="btn btn-secondary btn-disabled" disabled>${t('shop.equippedLabel')}</button>
                                ` : (isUnlocked ? `
                                    <button class="btn btn-primary" onclick="window.shopManager.equipTheme('${th.id}')">${t('shop.btnEquip')}</button>
                                ` : `
                                    <button class="btn btn-action ${canAfford ? '' : 'btn-disabled'}" 
                                            onclick="window.shopManager.buyTheme('${th.id}', ${th.cost})"
                                            ${canAfford ? '' : 'disabled'}>
                                        ${t('shop.btnBuy')}
                                    </button>
                                `)}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } else if (this.currentTab === 'titles') {
            const unlockedTitles = profile.unlockedTitles || ['OPERATOR'];
            const activeTitle = profile.activeTitle || 'OPERATOR';
            grid.innerHTML = this.titles.map(title => {
                const isUnlocked = unlockedTitles.includes(title.id);
                const isActive = activeTitle === title.id;
                const canAfford = profile.credits >= title.cost;
                const statusText = isActive ? t('shop.equippedLabel') : (isUnlocked ? t('shop.acquiredLabel') : t('shop.lockedLabel'));
                return `
                    <div class="shop-card ${isActive ? 'item-active' : ''}">
                        <div class="shop-card-icon">${title.icon}</div>
                        <div class="shop-card-body">
                            <div class="shop-item-header">
                                <span class="shop-item-name">${title.name}</span>
                                <span class="shop-item-owned">${statusText}</span>
                            </div>
                            <p class="shop-item-desc">${title.desc}</p>
                            <div class="shop-item-footer">
                                <span class="shop-item-price">${isUnlocked ? t('shop.acquiredLabel') : t('shop.costLabel', { cost: title.cost })}</span>
                                ${isActive ? `
                                    <button class="btn btn-secondary btn-disabled" disabled>${t('shop.equippedLabel')}</button>
                                ` : (isUnlocked ? `
                                    <button class="btn btn-primary" onclick="window.shopManager.equipTitle('${title.id}')">${t('shop.btnEquip')}</button>
                                ` : `
                                    <button class="btn btn-action ${canAfford ? '' : 'btn-disabled'}" 
                                            onclick="window.shopManager.buyTitle('${title.id}', ${title.cost})"
                                            ${canAfford ? '' : 'disabled'}>
                                        ${t('shop.btnBuy')}
                                    </button>
                                `)}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    buy(itemId, cost) {
        if (window.storageManager.buyExploit(itemId, cost)) {
            if (window.soundEngine) window.soundEngine.playSuccess();
            this.renderShop();
            this.updateInventoryHud();
            if (window.gameManager) window.gameManager.updateHud();
        } else {
            if (window.soundEngine) window.soundEngine.playError();
        }
    }

    buyTheme(themeId, cost) {
        if (window.storageManager.unlockTheme(themeId, cost)) {
            window.storageManager.setTheme(themeId);
            if (window.soundEngine) window.soundEngine.playPersonalBest();
            this.renderShop();
            if (window.gameManager) window.gameManager.updateHud();
        } else {
            if (window.soundEngine) window.soundEngine.playError();
        }
    }

    equipTheme(themeId) {
        if (window.storageManager.setTheme(themeId)) {
            if (window.soundEngine) window.soundEngine.playSelect();
            this.renderShop();
        }
    }

    buyTitle(titleId, cost) {
        if (window.storageManager.unlockTitle(titleId, cost)) {
            window.storageManager.setTitle(titleId);
            if (window.soundEngine) window.soundEngine.playPersonalBest();
            this.renderShop();
            if (window.gameManager) {
                window.gameManager.updateHud();
                window.gameManager.renderStats();
            }
        } else {
            if (window.soundEngine) window.soundEngine.playError();
        }
    }

    equipTitle(titleId) {
        if (window.storageManager.setTitle(titleId)) {
            if (window.soundEngine) window.soundEngine.playSelect();
            this.renderShop();
            if (window.gameManager) {
                window.gameManager.updateHud();
                window.gameManager.renderStats();
            }
        }
    }

    updateInventoryHud() {
        const bar = document.getElementById('ingame-inventory-bar');
        if (!bar) return;

        const inventory = window.storageManager.data.inventory;
        bar.innerHTML = this.catalog.map(item => {
            const count = inventory[item.id] || 0;
            return `
                <button class="exploit-chip ${count > 0 ? '' : 'depleted'}" 
                        id="btn-exploit-${item.id}"
                        onclick="window.gameManager.triggerExploit('${item.id}')"
                        title="${item.name} (${item.desc})"
                        aria-label="${item.name}">
                    <span class="chip-icon">${item.icon}</span>
                    <span class="chip-name">${item.name.split(' ')[0]}</span>
                    <span class="chip-count">x${count}</span>
                </button>
            `;
        }).join('');
    }
}

window.shopManager = new ShopManager();
