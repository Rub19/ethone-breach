/**
 * ETHONE: BREACH - Internationalization (i18n) Engine
 * Lightweight, zero-dependency translation & localization system for FR and EN.
 */
class I18nManager {
    constructor() {
        this.locales = {};
        this.currentLocale = 'fr';
        this.changeListeners = [];
    }

    registerLocale(lang, catalog) {
        this.locales[lang] = catalog;
    }

    init(defaultLocale = 'fr') {
        let saved = null;
        try {
            if (window.storageManager && window.storageManager.data && window.storageManager.data.settings) {
                saved = window.storageManager.data.settings.language;
            }
        } catch (e) {
            // Storage not yet ready, will fallback
        }

        const navLang = (typeof navigator !== 'undefined' && navigator.language) ? navigator.language.slice(0, 2) : 'fr';
        const initial = saved || (this.locales[navLang] ? navLang : defaultLocale);
        this.setLocale(initial, false);
    }

    setLocale(lang, save = true) {
        if (!this.locales[lang]) {
            console.warn(`[i18n] Locale '${lang}' not loaded, falling back to 'fr'.`);
            lang = 'fr';
        }

        this.currentLocale = lang;
        if (typeof document !== 'undefined') {
            document.documentElement.lang = lang;
            const docTitle = this.t('common.documentTitle');
            if (docTitle && docTitle !== 'common.documentTitle') {
                document.title = docTitle;
            }
        }

        if (save && window.storageManager) {
            window.storageManager.setLanguage(lang);
        }

        this.updateDOM();

        // Notify listeners
        this.changeListeners.forEach(listener => {
            try {
                listener(lang);
            } catch (err) {
                console.error('[i18n] Error in change listener:', err);
            }
        });
    }

    onLocaleChange(callback) {
        if (typeof callback === 'function') {
            this.changeListeners.push(callback);
        }
    }

    t(key, params = {}) {
        if (!key) return '';

        const catalog = this.locales[this.currentLocale] || this.locales['fr'] || {};
        const fallbackCatalog = this.locales['fr'] || {};

        let text = this.resolvePath(catalog, key);
        if (text === undefined) {
            text = this.resolvePath(fallbackCatalog, key);
        }

        if (text === undefined) {
            // Return the key itself as a visible fallback
            return key;
        }

        if (typeof text !== 'string') {
            return text;
        }

        // Replace parameters {variable}
        return text.replace(/\{(\w+)\}/g, (match, paramKey) => {
            return params[paramKey] !== undefined ? params[paramKey] : match;
        });
    }

    resolvePath(obj, path) {
        if (!obj || !path) return undefined;
        const parts = path.split('.');
        let curr = obj;
        for (const part of parts) {
            if (curr && typeof curr === 'object' && part in curr) {
                curr = curr[part];
            } else {
                return undefined;
            }
        }
        return curr;
    }

    plural(count, singularKey, pluralKey, params = {}) {
        const c = typeof count === 'number' && !isNaN(count) ? count : 0;
        const key = Math.abs(c) === 1 ? singularKey : pluralKey;
        return this.t(key, { count: this.formatNumber(c), ...params });
    }

    formatNumber(val) {
        if (typeof val !== 'number' || isNaN(val)) return '0';
        try {
            return new Intl.NumberFormat(this.currentLocale).format(val);
        } catch (e) {
            return String(val);
        }
    }

    formatDate(dateVal) {
        try {
            const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
            return new Intl.DateTimeFormat(this.currentLocale, {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).format(d);
        } catch (e) {
            return String(dateVal);
        }
    }

    hasKey(key) {
        if (!key) return false;
        const catalog = this.locales[this.currentLocale] || this.locales['fr'] || {};
        return this.resolvePath(catalog, key) !== undefined;
    }

    updateDOM(root = (typeof document !== 'undefined' ? document : null)) {
        if (typeof document === 'undefined' || !root) return;

        if (root === document || root === document.documentElement) {
            document.documentElement.lang = this.currentLocale;
            const docTitle = this.t('common.documentTitle');
            if (docTitle && docTitle !== 'common.documentTitle') {
                document.title = docTitle;
            }
        }

        // data-i18n for textContent
        root.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (key) {
                el.textContent = this.t(key);
            }
        });

        // data-i18n-html for innerHTML when formatting is needed
        root.querySelectorAll('[data-i18n-html]').forEach(el => {
            const key = el.getAttribute('data-i18n-html');
            if (key) {
                el.innerHTML = this.t(key);
            }
        });

        // data-i18n-aria for aria-label
        root.querySelectorAll('[data-i18n-aria]').forEach(el => {
            const key = el.getAttribute('data-i18n-aria');
            if (key) {
                el.setAttribute('aria-label', this.t(key));
            }
        });

        // data-i18n-title for tooltip/title
        root.querySelectorAll('[data-i18n-title]').forEach(el => {
            const key = el.getAttribute('data-i18n-title');
            if (key) {
                el.setAttribute('title', this.t(key));
            }
        });

        // data-i18n-placeholder for inputs
        root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (key) {
                el.setAttribute('placeholder', this.t(key));
            }
        });
    }
}

window.i18nManager = new I18nManager();
window.t = (key, params) => window.i18nManager.t(key, params);
window.tPlural = (count, sKey, pKey, params) => window.i18nManager.plural(count, sKey, pKey, params);
