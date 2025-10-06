/**
 * Contrôleur de base - Classe parent pour tous les contrôleurs
 */
class BaseController {
  constructor(model, cacheService) {
    this.model = model;
    this.cache = cacheService;
    this.security = null;
  }

  /**
   * Initialiser le contrôleur
   */
  init() {
    this.security = window.app?.getService('security');
  }

  /**
   * Charger les données du modèle
   */
  async loadModelData() {
    if (!this.model.isLoaded()) {
      await this.model.load();
    }
    return this.model.getData();
  }

  /**
   * Charger une vue depuis le cache ou le serveur
   */
  async loadView(viewName) {
    // Vérifier le cache d'abord
    const cachedView = this.cache?.getCachedView(viewName);
    if (cachedView) {
      return cachedView;
    }

    // Valider le nom de vue
    if (this.security && !this.security.validateFileName(viewName)) {
      throw new Error(`Nom de vue invalide: ${viewName}`);
    }

    try {
      const response = await fetch(`views/${viewName}.html`);
      if (!response.ok) {
        throw new Error(`Vue ${viewName} non trouvée`);
      }
      
      const content = await response.text();
      
      // Mettre en cache
      this.cache?.cacheView(viewName, content);
      
      return content;
    } catch (error) {
      console.error(`Erreur lors du chargement de la vue ${viewName}:`, error);
      throw error;
    }
  }

  /**
   * Injecter le contenu d'une vue dans le DOM
   */
  injectViewContent(viewName, content) {
    // Créer un conteneur temporaire pour parser le HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    
    // Récupérer l'élément principal de la vue
    const viewElement = tempDiv.firstElementChild;
    
    if (viewElement) {
      // Chercher si l'élément existe déjà dans le DOM
      const existingElement = document.getElementById(viewElement.id);
      
      if (existingElement) {
        // Remplacer le contenu existant
        existingElement.outerHTML = content;
      } else {
        // Ajouter au main si l'élément n'existe pas
        const main = document.querySelector('main');
        if (main) {
          main.insertAdjacentHTML('beforeend', content);
        }
      }
      
      // Afficher l'élément
      const finalElement = document.getElementById(viewElement.id);
      if (finalElement) {
        finalElement.style.display = 'block';
      }
    }
  }

  /**
   * Afficher une erreur de vue
   */
  showViewError(viewName, error) {
    const main = document.querySelector('main');
    if (main) {
      const escapedViewName = this.security ? this.security.escapeHtml(viewName) : viewName;
      const errorMessage = this.security ? this.security.escapeHtml(error.message) : error.message;
      
      const errorHtml = `
        <section id="${escapedViewName}" style="display: block;">
          <div class="container">
            <div style="text-align: center; padding: 40px; color: var(--dim);">
              <div style="font-size: 24px; margin-bottom: 10px;">⚠️</div>
              <p>Erreur lors du chargement de la vue ${escapedViewName}</p>
              <p>${errorMessage}</p>
              <button class="btn" id="retry-${escapedViewName}">Réessayer</button>
            </div>
          </div>
        </section>
      `;
      main.insertAdjacentHTML('beforeend', errorHtml);
      
      // Ajouter l'événement de retry
      const retryButton = document.getElementById(`retry-${escapedViewName}`);
      if (retryButton) {
        retryButton.addEventListener('click', () => {
          this.loadView(viewName).then(content => {
            this.injectViewContent(viewName, content);
          }).catch(err => {
            this.showViewError(viewName, err);
          });
        });
      }
    }
  }

  /**
   * Cacher toutes les sections
   */
  hideAllSections() {
    const sections = document.querySelectorAll('main > section, main > header');
    sections.forEach(section => {
      section.style.display = 'none';
    });
  }

  /**
   * Afficher une section
   */
  showSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
      section.style.display = 'block';
    }
  }
}

