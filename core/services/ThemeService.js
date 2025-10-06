/**
 * Service de thème - Gestion des thèmes clair/sombre
 */
class ThemeService {
  constructor() {
    this.KEY = "site-theme";
    this.VALID_THEMES = ["light", "dark"];
    this.DEFAULT_THEME = "dark";
    this.root = document.documentElement;
    this.btn = null;
    this.currentTheme = null;
  }

  init() {
    this.btn = document.getElementById("themeToggle");
    this.currentTheme = this.getValidTheme();
    this.applyTheme(this.currentTheme);
    
    if (this.btn) {
      this.btn.addEventListener("click", () => this.toggleTheme());
    }

    // Écouter les changements de préférence système
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
      mediaQuery.addEventListener('change', (e) => {
        if (!this.hasUserPreference()) {
          this.applyTheme(e.matches ? 'light' : 'dark');
        }
      });
    }
  }

  /**
   * Récupérer un thème valide depuis le localStorage
   */
  getValidTheme() {
    try {
      const saved = localStorage.getItem(this.KEY);
      if (saved && this.VALID_THEMES.includes(saved)) {
        return saved;
      }
    } catch (error) {
      console.warn('Erreur lors de la lecture du localStorage:', error);
    }
    return this.DEFAULT_THEME;
  }

  /**
   * Vérifier si l'utilisateur a une préférence sauvegardée
   */
  hasUserPreference() {
    try {
      return localStorage.getItem(this.KEY) !== null;
    } catch {
      return false;
    }
  }

  /**
   * Sauvegarder un thème de manière sécurisée
   */
  saveTheme(theme) {
    try {
      if (this.VALID_THEMES.includes(theme)) {
        localStorage.setItem(this.KEY, theme);
        this.currentTheme = theme;
      }
    } catch (error) {
      console.warn('Erreur lors de la sauvegarde du localStorage:', error);
    }
  }

  /**
   * Appliquer un thème
   */
  applyTheme(theme) {
    // Valider le thème avant de l'appliquer
    const validTheme = this.VALID_THEMES.includes(theme) ? theme : this.DEFAULT_THEME;
    
    if (validTheme === "light") {
      this.root.style.colorScheme = "light";
      this.root.classList.add("light");
      this.root.classList.remove("dark");
    } else {
      this.root.style.colorScheme = "dark";
      this.root.classList.remove("light");
      this.root.classList.add("dark");
    }
    
    this.saveTheme(validTheme);
    this.updateThemeButton(validTheme);
  }

  /**
   * Mettre à jour le bouton de thème
   */
  updateThemeButton(theme) {
    if (this.btn) {
      this.btn.textContent = theme === 'light' ? '🌙' : '☀️';
      this.btn.setAttribute('aria-label', 
        theme === 'light' ? 'Passer au thème sombre' : 'Passer au thème clair'
      );
    }
  }

  /**
   * Basculer entre les thèmes
   */
  toggleTheme() {
    const newTheme = this.currentTheme === "light" ? "dark" : "light";
    this.applyTheme(newTheme);
  }

  /**
   * Obtenir le thème actuel
   */
  getCurrentTheme() {
    return this.currentTheme;
  }

  /**
   * Forcer un thème spécifique
   */
  setTheme(theme) {
    if (this.VALID_THEMES.includes(theme)) {
      this.applyTheme(theme);
    } else {
      console.warn(`Thème invalide: ${theme}`);
    }
  }

  /**
   * Réinitialiser au thème par défaut
   */
  resetToDefault() {
    this.applyTheme(this.DEFAULT_THEME);
  }

  /**
   * Détecter la préférence système
   */
  getSystemPreference() {
    if (window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return this.DEFAULT_THEME;
  }

  /**
   * Obtenir les thèmes disponibles
   */
  getAvailableThemes() {
    return [...this.VALID_THEMES];
  }
}

