/**
 * Contrôleur des pages - Gestion des pages du site
 */
class PagesController extends BaseController {
  constructor(pagesModel, cacheService) {
    super(pagesModel, cacheService);
  }

  /**
   * Afficher la page d'accueil
   */
  async showHome() {
    try {
      this.hideAllSections();
      
      // Charger et injecter les vues pour la page d'accueil
      const heroContent = await this.loadView('hero');
      this.injectViewContent('hero', heroContent);
      
      const aboutContent = await this.loadView('about');
      this.injectViewContent('about', aboutContent);

      const projectsContent = await this.loadView('projects');
      this.injectViewContent('projects', projectsContent);
      
      console.log('Page d\'accueil chargée');
    } catch (error) {
      console.error('Erreur lors du chargement de la page d\'accueil:', error);
      this.showViewError('home', error);
    }
  }

  /**
   * Afficher la page À propos
   */
  async showAbout() {
    try {
      this.hideAllSections();
      
      const content = await this.loadView('about');
      this.injectViewContent('about', content);
      
      console.log('Page À propos chargée');
    } catch (error) {
      console.error('Erreur lors du chargement de la page À propos:', error);
      this.showViewError('about', error);
    }
  }

  /**
   * Afficher la page Projets
   */
  async showProjects() {
    try {
      this.hideAllSections();
      
      const content = await this.loadView('projects');
      this.injectViewContent('projects', content);
      
      console.log('Page Projets chargée');
    } catch (error) {
      console.error('Erreur lors du chargement de la page Projets:', error);
      this.showViewError('projects', error);
    }
  }

  /**
   * Afficher la page Galerie
   */
  async showGallery() {
    try {
      this.hideAllSections();
      
      const content = await this.loadView('gallery');
      this.injectViewContent('gallery', content);
      
      console.log('Page Galerie chargée');
    } catch (error) {
      console.error('Erreur lors du chargement de la page Galerie:', error);
      this.showViewError('gallery', error);
    }
  }

  /**
   * Obtenir les métadonnées d'une page
   */
  getPageMetadata(pageId) {
    return this.model.getPageMetadata(pageId);
  }

  /**
   * Vérifier si une page existe
   */
  pageExists(pageId) {
    return this.model.pageExists(pageId);
  }

  /**
   * Obtenir toutes les pages
   */
  getAllPages() {
    return this.model.getAllPages();
  }
}

