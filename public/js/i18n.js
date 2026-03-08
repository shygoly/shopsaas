/**
 * Internationalization (i18n) Module
 * Manages multi-language support across the application
 */

class I18nManager {
  constructor() {
    this.currentLang = localStorage.getItem('preferredLang') || 'en';
    this.translations = {};
  }

  /**
   * Register translations
   * @param {Object} translations - Object with language codes as keys
   */
  registerTranslations(translations) {
    this.translations = { ...this.translations, ...translations };
  }

  /**
   * Translate a key to current language
   * @param {string} key - Translation key
   * @param {*} defaultValue - Default value if key not found
   */
  t(key, defaultValue = key) {
    const lang = this.translations[this.currentLang];
    if (!lang) return defaultValue;
    return lang[key] || defaultValue;
  }

  /**
   * Toggle between languages
   * @param {string} newLang - Language code (optional, if not provided toggles between en/zh)
   */
  toggleLanguage(newLang = null) {
    if (newLang) {
      this.currentLang = newLang;
    } else {
      this.currentLang = this.currentLang === 'en' ? 'zh' : 'en';
    }
    localStorage.setItem('preferredLang', this.currentLang);
    this.updateContent();
  }

  /**
   * Get current language code
   */
  getCurrentLang() {
    return this.currentLang;
  }

  /**
   * Update all translated content on page
   */
  updateContent() {
    // Update language label button
    const langLabel = document.getElementById('lang-label');
    if (langLabel) {
      langLabel.textContent = this.currentLang === 'en' ? 'EN' : '中';
    }

    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const translated = this.t(key);
      if (translated) {
        el.textContent = translated;
      }
    });

    // Update title attributes
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      const translated = this.t(key);
      if (translated) {
        el.title = translated;
      }
    });

    // Trigger custom callback if page defines one
    if (typeof window.onLanguageChange === 'function') {
      window.onLanguageChange();
    }
  }

  /**
   * Get all translations for current language
   */
  getAllTranslations() {
    return this.translations[this.currentLang] || {};
  }
}

// Global i18n instance
const i18n = new I18nManager();

// Global translation function for templates
function _t(key, defaultValue = key) {
  return i18n.t(key, defaultValue);
}

// Global language toggle function for HTML onclick handlers
function toggleLanguage() {
  i18n.toggleLanguage();
}
