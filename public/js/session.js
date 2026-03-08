/**
 * Session Management Module
 * Handles authentication, user profile, and session state across all pages
 */

class SessionManager {
  constructor() {
    this.user = null;
    this.isLoading = true;
    this.isAuthenticated = false;
  }

  /**
   * Initialize session - verify auth and load user data
   */
  async init() {
    try {
      const response = await fetch('/api/user');

      if (!response.ok) {
        console.warn('Auth check failed, redirecting to login');
        this.redirectToLogin();
        return false;
      }

      const data = await response.json();
      if (data.user) {
        this.user = data.user;
        this.isAuthenticated = true;
        this.updateUserProfile();
        return true;
      } else {
        this.redirectToLogin();
        return false;
      }
    } catch (error) {
      console.error('Session init failed:', error);
      // Fall back to test mode if in development
      if (this.isDevelopment()) {
        this.useMockUser();
        return true;
      }
      this.redirectToLogin();
      return false;
    }
  }

  /**
   * Update UI with user profile information
   */
  updateUserProfile() {
    if (!this.user) return;

    const nameEl = document.getElementById('user-name-display');
    const emailEl = document.getElementById('user-email-display');

    if (nameEl) {
      nameEl.textContent = this.user.name || this.user.email.split('@')[0];
    }
    if (emailEl) {
      emailEl.textContent = this.user.email;
    }
  }

  /**
   * Use mock user for testing/development
   */
  useMockUser() {
    this.user = {
      id: 'mock-user',
      email: 'test@example.com',
      name: 'Test User',
      isMockUser: true
    };
    this.isAuthenticated = true;

    this.updateUserProfile();

    // Add test mode indicator
    const badge = document.createElement('div');
    badge.className = 'fixed bottom-4 left-4 bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1.5 rounded border border-yellow-200 z-50';
    badge.innerHTML = '⚠️ TEST MODE';
    document.body.appendChild(badge);

    console.warn('Using mock user - TEST MODE enabled');
  }

  /**
   * Logout current user
   */
  async logout() {
    try {
      await fetch('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    }
    window.location.href = '/';
  }

  /**
   * Check if running in development
   */
  isDevelopment() {
    return window.location.hostname === 'localhost' ||
           window.location.hostname === '127.0.0.1';
  }

  /**
   * Redirect to login page
   */
  redirectToLogin() {
    window.location.href = '/login.html';
  }

  /**
   * Get current user data
   */
  getUser() {
    return this.user;
  }

  /**
   * Check if user is authenticated
   */
  isLoggedIn() {
    return this.isAuthenticated && this.user !== null;
  }
}

// Global session instance
const session = new SessionManager();

// Global logout function for HTML onclick handlers
async function logout() {
  await session.logout();
}
