/**
 * Application principale - Point d'entrée MVC
 * Gère l'initialisation et la coordination des composants
 */
class App {
  constructor() {
    this.router = null;
    this.controllers = new Map();
    this.models = new Map();
    this.views = new Map();
    this.services = new Map();
    
    this.init();
  }

  async init() {
    try {
      // Initialiser les services de base
      await this.initServices();
      
      // Initialiser les modèles
      await this.initModels();
      
      // Initialiser les contrôleurs
      await this.initControllers();
      
      // Initialiser le routeur
      await this.initRouter();
      
      // Démarrer l'application
      this.start();
      
      console.log('Application initialisée avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'initialisation de l\'application:', error);
      this.showError('Erreur lors du chargement de l\'application');
    }
  }

  async initServices() {
    // Service de sécurité
    this.services.set('security', new SecurityService());
    
    // Service de cache
    this.services.set('cache', new CacheService());
    
    // Service de validation
    this.services.set('validation', new ValidationService());
    
    // Service de thème
    this.services.set('theme', new ThemeService());
    
    // Service de popup de développement
    this.services.set('devWarning', new DevWarningService());
  }

  async initModels() {
    // Modèle des compétences
    this.models.set('skills', new SkillsModel());
    
    // Modèle des pages
    this.models.set('pages', new PagesModel());
    
    // Modèle de contact
    this.models.set('contact', new ContactModel());
  }

  async initControllers() {
    // Contrôleur principal des pages
    this.controllers.set('pages', new PagesController(
      this.models.get('pages'),
      this.services.get('cache')
    ));
    
    // Contrôleur des compétences
    this.controllers.set('skills', new SkillsController(
      this.models.get('skills'),
      this.services.get('cache')
    ));
    
    // Contrôleur de contact
    this.controllers.set('contact', new ContactController(
      this.models.get('contact'),
      this.services.get('validation')
    ));
  }

  async initRouter() {
    this.router = new Router();
    
    // Définir les routes
    this.router.addRoute('home', () => this.controllers.get('pages').showHome());
    this.router.addRoute('about', () => this.controllers.get('pages').showAbout());
    this.router.addRoute('projects', () => this.controllers.get('pages').showProjects());
    this.router.addRoute('skills', () => this.controllers.get('skills').showSkills());
    this.router.addRoute('gallery', () => this.controllers.get('pages').showGallery());
    this.router.addRoute('contact', () => this.controllers.get('contact').showContact());
    
    // Route par défaut
    this.router.setDefaultRoute('home');
  }

  start() {
    // Initialiser les services globaux
    this.services.get('theme').init();
    this.services.get('devWarning').init();
    
    // Démarrer le routeur
    this.router.start();
    
    // Initialiser les contrôleurs
    this.controllers.forEach(controller => {
      if (typeof controller.init === 'function') {
        controller.init();
      }
    });
  }

  // API publique pour accéder aux services
  getService(name) {
    return this.services.get(name);
  }

  getModel(name) {
    return this.models.get(name);
  }

  getController(name) {
    return this.controllers.get(name);
  }

  showError(message) {
    const main = document.querySelector('main');
    if (main) {
      main.innerHTML = `
        <section id="error" style="display: block;">
          <div class="container">
            <div style="text-align: center; padding: 40px; color: var(--dim);">
              <div style="font-size: 24px; margin-bottom: 10px;">⚠️</div>
              <p>${this.services.get('security').escapeHtml(message)}</p>
              <button class="btn" onclick="location.reload()">Recharger</button>
            </div>
          </div>
        </section>
      `;
    }
  }
}

// Instance globale de l'application
window.app = new App();

