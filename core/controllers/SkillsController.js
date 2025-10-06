/**
 * Contrôleur des compétences - Gestion de l'arbre de compétences
 */
class SkillsController extends BaseController {
  constructor(skillsModel, cacheService) {
    super(skillsModel, cacheService);
    this.skillsComponent = null;
  }

  /**
   * Afficher la page des compétences
   */
  async showSkills() {
    try {
      this.hideAllSections();
      
      // Afficher la section skills existante
      const skillsSection = document.getElementById('skills');
      if (skillsSection) {
        skillsSection.style.display = 'block';
        
        // Charger les données des compétences
        await this.loadModelData();
        
        // Initialiser le composant SkillsTreeMap
        this.initializeSkillsComponent();
      } else {
        throw new Error('Section skills non trouvée');
      }
      
      console.log('Page Compétences chargée');
    } catch (error) {
      console.error('Erreur lors du chargement de la page Compétences:', error);
      this.showSkillsError();
    }
  }

  /**
   * Initialiser le composant SkillsTreeMap
   */
  initializeSkillsComponent() {
    const container = document.getElementById('skills-content');
    if (!container) {
      console.error('Conteneur skills-content non trouvé');
      return;
    }

    // Nettoyer le conteneur
    container.innerHTML = '';
    
    // Créer le conteneur pour le composant
    container.innerHTML = `
      <div id="skillsTreeContainer"></div>
    `;

    // Attendre que le DOM soit mis à jour
    setTimeout(() => {
      const treeContainer = document.getElementById('skillsTreeContainer');
      if (!treeContainer) {
        console.error('Conteneur skillsTreeContainer non trouvé');
        return;
      }

      // Vérifier que le composant SkillsTreeMap est disponible
      if (window.SkillsTreeMap) {
        try {
          // Détruire l'instance précédente si elle existe
          if (this.skillsComponent && typeof this.skillsComponent.destroy === 'function') {
            this.skillsComponent.destroy();
          }
          
          // Créer une nouvelle instance
          this.skillsComponent = new SkillsTreeMap('skillsTreeContainer', {
            height: 'calc(100vh - 180px)',
            showControls: true,
            showMinimap: true,
            showInstructions: true
          });
          
          console.log('SkillsTreeMap initialisé avec succès');
        } catch (error) {
          console.error('Erreur lors de l\'initialisation de SkillsTreeMap:', error);
          this.showSkillsError();
        }
      } else {
        console.error('Composant SkillsTreeMap non disponible');
        this.showSkillsError();
      }
    }, 100);
  }

  /**
   * Afficher une erreur pour les compétences
   */
  showSkillsError() {
    const container = document.getElementById('skills-content');
    if (container) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px; color: var(--dim);">
          <div style="font-size: 24px; margin-bottom: 10px;">⚠️</div>
          <p>Erreur lors du chargement des compétences</p>
          <button class="btn" id="retry-skills">Réessayer</button>
        </div>
      `;
      
      // Ajouter l'événement de retry
      const retryButton = document.getElementById('retry-skills');
      if (retryButton) {
        retryButton.addEventListener('click', () => {
          this.showSkills();
        });
      }
    }
  }

  /**
   * Obtenir les statistiques des compétences
   */
  getSkillsStats() {
    return this.model.getStats();
  }

  /**
   * Rechercher des compétences
   */
  searchSkills(query) {
    return this.model.searchSkills(query);
  }

  /**
   * Obtenir les compétences par niveau
   */
  getSkillsByLevel(level) {
    return this.model.getSkillsByLevel(level);
  }

  /**
   * Obtenir les compétences débloquées
   */
  getUnlockedSkills() {
    return this.model.getUnlockedSkills();
  }

  /**
   * Nettoyer le composant
   */
  cleanup() {
    if (this.skillsComponent && typeof this.skillsComponent.destroy === 'function') {
      this.skillsComponent.destroy();
      this.skillsComponent = null;
    }
  }
}

