/**
 * Navigation Module
 * Manages sidebar menu and navigation state
 */

class NavigationManager {
  constructor() {
    this.navItems = [
      {
        id: 'dashboard',
        href: '/dashboard',
        icon: 'dashboard',
        labelKey: 'nav_dashboard',
        label: 'Dashboard'
      },
      {
        id: 'shops',
        href: '/shops',
        icon: 'storefront',
        labelKey: 'nav_shops',
        label: 'Shops'
      },
      {
        id: 'billing',
        href: '/billing',
        icon: 'credit_card',
        labelKey: 'nav_billing',
        label: 'Billing'
      },
      {
        id: 'ai-assistant',
        href: '/ai-assistant',
        icon: 'smart_toy',
        labelKey: 'nav_ai_assistant',
        label: 'AI Assistant'
      }
    ];
  }

  /**
   * Render navigation menu
   * @param {string} activePage - Current page id
   */
  render(activePage = null) {
    const navMenu = document.getElementById('nav-menu');
    if (!navMenu) return;

    // Auto-detect active page from URL if not provided
    if (!activePage) {
      const path = window.location.pathname;
      const match = path.match(/\/(dashboard|shops|billing|ai-assistant)/);
      activePage = match ? match[1] : 'dashboard';
    }

    navMenu.innerHTML = this.navItems.map(item => {
      const isActive = activePage === item.id;
      const activeClass = isActive
        ? 'bg-primary/10 dark:bg-primary/20 text-primary'
        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800';

      return `
        <a class="flex items-center gap-3 px-3 py-2 rounded-lg ${activeClass} transition-colors" href="${item.href}">
          <span class="material-symbols-outlined">${item.icon}</span>
          <p class="text-sm font-medium" data-i18n="${item.labelKey}">${item.label}</p>
        </a>
      `;
    }).join('');

    // Update i18n for newly rendered items
    if (typeof i18n !== 'undefined') {
      i18n.updateContent();
    }
  }

  /**
   * Set active navigation item
   * @param {string} pageId - Page id to activate
   */
  setActive(pageId) {
    const navItems = document.querySelectorAll('#nav-menu a');
    navItems.forEach(item => {
      const isActive = item.getAttribute('href').includes(pageId);
      if (isActive) {
        item.className = 'flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 dark:bg-primary/20 text-primary transition-colors';
      } else {
        item.className = 'flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors';
      }
    });
  }

  /**
   * Get navigation items
   */
  getItems() {
    return this.navItems;
  }
}

// Global navigation instance
const navigation = new NavigationManager();

// Initialize navigation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  navigation.render();
});
