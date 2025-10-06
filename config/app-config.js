/**
 * Configuration de l'application MVC
 */
const AppConfig = {
  // Configuration générale
  app: {
    name: 'Dragecko Portfolio',
    version: '2.0.0',
    environment: 'development', // development, production
    debug: true
  },

  // Configuration des services
  services: {
    cache: {
      maxSize: 50,
      defaultTtl: 5 * 60 * 1000, // 5 minutes
      viewTtl: 10 * 60 * 1000    // 10 minutes pour les vues
    },
    security: {
      maxContentLength: 10000,
      allowedFileExtensions: ['.html', '.js', '.css', '.json']
    },
    theme: {
      defaultTheme: 'dark',
      validThemes: ['light', 'dark']
    }
  },

  // Configuration des routes
  routes: {
    default: 'home',
    pages: {
      home: { view: 'hero', additionalViews: ['about'] },
      about: { view: 'about' },
      projects: { view: 'projects' },
      skills: { view: 'skills', isSpecial: true },
      gallery: { view: 'gallery' },
      contact: { view: 'contact' }
    }
  },

  // Configuration des modèles
  models: {
    skills: {
      dataUrl: './models/skills.json',
      validation: {
        requiredFields: ['id', 'name', 'level', 'progress', 'description', 'icon'],
        progressRange: [0, 100]
      }
    },
    contact: {
      email: 'contact@dragecko.ch',
      timezone: 'Europe/Zurich',
      location: 'Suisse'
    }
  },

  // Configuration des vues
  views: {
    basePath: 'views/',
    cacheEnabled: true,
    errorHandling: true
  },

  // Configuration des composants
  components: {
    skillsTreeMap: {
      height: 'calc(100vh - 180px)',
      showControls: true,
      showMinimap: true,
      showInstructions: true,
      nodeWidth: 220,
      nodeHeight: 280
    }
  },

  // Configuration de développement
  development: {
    showWarnings: true,
    logLevel: 'debug',
    enableHotReload: false
  },

  // Configuration de production
  production: {
    showWarnings: false,
    logLevel: 'error',
    enableHotReload: false,
    minifyAssets: true
  }
};

// Export pour utilisation
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppConfig;
}
if (typeof window !== 'undefined') {
  window.AppConfig = AppConfig;
}

