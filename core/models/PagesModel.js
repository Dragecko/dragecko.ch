/**
 * Modèle des pages - Gestion des données des pages
 */
class PagesModel extends BaseModel {
  constructor() {
    super();
    this.pages = new Map();
    this.initPages();
  }

  initPages() {
    // Définir les pages disponibles
    this.pages.set('home', {
      id: 'home',
      title: 'Accueil',
      description: 'Page d\'accueil du portfolio',
      viewFile: 'hero',
      additionalViews: ['about']
    });
    
    this.pages.set('about', {
      id: 'about',
      title: 'À propos',
      description: 'Informations personnelles et valeurs',
      viewFile: 'about'
    });
    
    this.pages.set('projects', {
      id: 'projects',
      title: 'Projets',
      description: 'Portfolio de projets réalisés',
      viewFile: 'projects'
    });
    
    this.pages.set('skills', {
      id: 'skills',
      title: 'Compétences',
      description: 'Arbre de compétences interactif',
      viewFile: 'skills',
      isSpecial: true // Page spéciale avec composant
    });
    
    this.pages.set('gallery', {
      id: 'gallery',
      title: 'Galerie',
      description: 'Galerie d\'images et réalisations',
      viewFile: 'gallery'
    });
    
    this.pages.set('contact', {
      id: 'contact',
      title: 'Contact',
      description: 'Formulaire de contact',
      viewFile: 'contact'
    });
  }

  async load() {
    try {
      this.data = Array.from(this.pages.values());
      this.loaded = true;
      this.error = null;
      return this.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  /**
   * Obtenir toutes les pages
   */
  getAllPages() {
    return Array.from(this.pages.values());
  }

  /**
   * Obtenir une page par ID
   */
  getPage(pageId) {
    return this.pages.get(pageId) || null;
  }

  /**
   * Obtenir les pages de navigation (pour le menu)
   */
  getNavigationPages() {
    return Array.from(this.pages.values()).filter(page => 
      !page.isSpecial && page.id !== 'home'
    );
  }

  /**
   * Vérifier si une page existe
   */
  pageExists(pageId) {
    return this.pages.has(pageId);
  }

  /**
   * Obtenir les métadonnées d'une page
   */
  getPageMetadata(pageId) {
    const page = this.getPage(pageId);
    if (!page) return null;
    
    return {
      title: page.title,
      description: page.description,
      viewFile: page.viewFile,
      isSpecial: page.isSpecial || false
    };
  }

  /**
   * Obtenir les vues supplémentaires pour une page
   */
  getAdditionalViews(pageId) {
    const page = this.getPage(pageId);
    return page?.additionalViews || [];
  }

  /**
   * Ajouter une page dynamiquement
   */
  addPage(pageData) {
    const { id, title, description, viewFile, isSpecial = false, additionalViews = [] } = pageData;
    
    if (!id || !title || !viewFile) {
      throw new Error('Données de page incomplètes');
    }
    
    this.pages.set(id, {
      id,
      title,
      description,
      viewFile,
      isSpecial,
      additionalViews
    });
  }

  /**
   * Supprimer une page
   */
  removePage(pageId) {
    if (pageId === 'home') {
      throw new Error('Impossible de supprimer la page d\'accueil');
    }
    
    return this.pages.delete(pageId);
  }

  /**
   * Mettre à jour une page
   */
  updatePage(pageId, updates) {
    const page = this.getPage(pageId);
    if (!page) {
      throw new Error(`Page ${pageId} non trouvée`);
    }
    
    const updatedPage = { ...page, ...updates };
    this.pages.set(pageId, updatedPage);
    
    return updatedPage;
  }
}

