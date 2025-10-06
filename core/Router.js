/**
 * Routeur MVC - Gestion des routes et navigation
 */
class Router {
  constructor() {
    this.routes = new Map();
    this.defaultRoute = 'home';
    this.currentRoute = null;
    this.init();
  }

  init() {
    // Écouter les changements d'URL
    window.addEventListener('hashchange', () => {
      this.handleRouteChange();
    });

    // Intercepter les clics sur les liens de navigation
    document.addEventListener('click', (e) => {
      if (e.target.matches('a[href^="#"]')) {
        e.preventDefault();
        const route = e.target.getAttribute('href').slice(1);
        this.navigateTo(route);
      }
    });
  }

  addRoute(name, handler) {
    if (typeof handler !== 'function') {
      throw new Error(`Handler pour la route '${name}' doit être une fonction`);
    }
    this.routes.set(name, handler);
  }

  setDefaultRoute(routeName) {
    if (!this.routes.has(routeName)) {
      throw new Error(`Route par défaut '${routeName}' n'existe pas`);
    }
    this.defaultRoute = routeName;
  }

  navigateTo(routeName) {
    if (routeName === this.currentRoute) return;
    
    window.location.hash = routeName;
  }

  handleRouteChange() {
    const route = window.location.hash.slice(1) || this.defaultRoute;
    this.loadRoute(route);
  }

  async loadRoute(routeName) {
    try {
      // Vérifier si la route existe
      if (!this.routes.has(routeName)) {
        console.warn(`Route '${routeName}' non trouvée, redirection vers la route par défaut`);
        this.navigateTo(this.defaultRoute);
        return;
      }

      // Mettre à jour la route courante
      this.currentRoute = routeName;
      
      // Exécuter le handler de la route
      const handler = this.routes.get(routeName);
      await handler();
      
      // Mettre à jour la navigation active
      this.updateActiveNavigation(routeName);
      
    } catch (error) {
      console.error(`Erreur lors du chargement de la route '${routeName}':`, error);
      this.showRouteError(routeName);
    }
  }

  updateActiveNavigation(routeName) {
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${routeName}` || (href === '#home' && routeName === 'home')) {
        link.classList.add('active');
      }
    });
  }

  showRouteError(routeName) {
    const main = document.querySelector('main');
    if (main) {
      const securityService = window.app?.getService('security');
      const escapedRoute = securityService ? securityService.escapeHtml(routeName) : routeName;
      
      main.innerHTML = `
        <section id="route-error" style="display: block;">
          <div class="container">
            <div style="text-align: center; padding: 40px; color: var(--dim);">
              <div style="font-size: 24px; margin-bottom: 10px;">⚠️</div>
              <p>Erreur lors du chargement de la page ${escapedRoute}</p>
              <button class="btn" onclick="window.app.router.navigateTo('home')">Retour à l'accueil</button>
            </div>
          </div>
        </section>
      `;
    }
  }

  start() {
    // Charger la route initiale
    this.handleRouteChange();
  }

  // API publique
  getCurrentRoute() {
    return this.currentRoute;
  }

  getRoutes() {
    return Array.from(this.routes.keys());
  }
}

