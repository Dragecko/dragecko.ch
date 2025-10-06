/**
 * Modèle des compétences - Gestion des données de compétences
 */
class SkillsModel extends BaseModel {
  constructor() {
    super();
    this.dataUrl = './models/skills.json';
    this.skillTree = null;
  }

  async load() {
    try {
      const response = await fetch(this.dataUrl);
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Valider la structure des données
      if (!data || !data.skillTree) {
        throw new Error('Structure de données invalide');
      }
      
      // Valider chaque compétence
      const validationService = window.app?.getService('validation');
      if (validationService) {
        for (const [skillId, skill] of Object.entries(data.skillTree)) {
          const validation = validationService.validateSkillData(skill);
          if (!validation.isValid) {
            console.warn(`Compétence invalide ignorée: ${skillId}`, validation.errors);
            delete data.skillTree[skillId];
          }
        }
      }
      
      this.skillTree = data.skillTree;
      this.data = data;
      this.loaded = true;
      this.error = null;
      
      return this.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  /**
   * Obtenir l'arbre de compétences
   */
  getSkillTree() {
    return this.skillTree;
  }

  /**
   * Obtenir une compétence par ID
   */
  getSkill(skillId) {
    return this.skillTree?.[skillId] || null;
  }

  /**
   * Obtenir les compétences par niveau
   */
  getSkillsByLevel(level) {
    if (!this.skillTree) return [];
    
    return Object.values(this.skillTree).filter(skill => skill.level === level);
  }

  /**
   * Obtenir les compétences par tier
   */
  getSkillsByTier(tier) {
    if (!this.skillTree) return [];
    
    return Object.values(this.skillTree).filter(skill => skill.tier === tier);
  }

  /**
   * Obtenir les compétences débloquées
   */
  getUnlockedSkills() {
    if (!this.skillTree) return [];
    
    return Object.values(this.skillTree).filter(skill => skill.unlocked);
  }

  /**
   * Obtenir les compétences verrouillées
   */
  getLockedSkills() {
    if (!this.skillTree) return [];
    
    return Object.values(this.skillTree).filter(skill => !skill.unlocked);
  }

  /**
   * Obtenir les compétences par progression
   */
  getSkillsByProgress(minProgress = 0, maxProgress = 100) {
    if (!this.skillTree) return [];
    
    return Object.values(this.skillTree).filter(skill => 
      skill.progress >= minProgress && skill.progress <= maxProgress
    );
  }

  /**
   * Rechercher des compétences
   */
  searchSkills(query) {
    if (!this.skillTree || !query) return [];
    
    const lowerQuery = query.toLowerCase();
    return Object.values(this.skillTree).filter(skill => 
      skill.name.toLowerCase().includes(lowerQuery) ||
      skill.description.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Obtenir les statistiques des compétences
   */
  getStats() {
    if (!this.skillTree) return null;
    
    const skills = Object.values(this.skillTree);
    const total = skills.length;
    const unlocked = skills.filter(skill => skill.unlocked).length;
    const locked = total - unlocked;
    
    const avgProgress = skills.reduce((sum, skill) => sum + skill.progress, 0) / total;
    
    const byLevel = {};
    skills.forEach(skill => {
      byLevel[skill.level] = (byLevel[skill.level] || 0) + 1;
    });
    
    return {
      total,
      unlocked,
      locked,
      averageProgress: Math.round(avgProgress),
      byLevel,
      completionRate: Math.round((unlocked / total) * 100)
    };
  }

  /**
   * Mettre à jour une compétence
   */
  updateSkill(skillId, updates) {
    if (!this.skillTree || !this.skillTree[skillId]) {
      throw new Error(`Compétence ${skillId} non trouvée`);
    }
    
    // Valider les mises à jour
    const validationService = window.app?.getService('validation');
    if (validationService) {
      const updatedSkill = { ...this.skillTree[skillId], ...updates };
      const validation = validationService.validateSkillData(updatedSkill);
      if (!validation.isValid) {
        throw new Error(`Données invalides: ${validation.errors.join(', ')}`);
      }
    }
    
    // Appliquer les mises à jour
    this.skillTree[skillId] = { ...this.skillTree[skillId], ...updates };
    
    return this.skillTree[skillId];
  }
}

