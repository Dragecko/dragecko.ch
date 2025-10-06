/**
 * Modèle de base - Classe parent pour tous les modèles
 */
class BaseModel {
  constructor() {
    this.data = null;
    this.loaded = false;
    this.error = null;
  }

  /**
   * Charger les données (à implémenter par les classes enfants)
   */
  async load() {
    throw new Error('Méthode load() doit être implémentée par la classe enfant');
  }

  /**
   * Obtenir les données
   */
  getData() {
    return this.data;
  }

  /**
   * Vérifier si les données sont chargées
   */
  isLoaded() {
    return this.loaded;
  }

  /**
   * Obtenir l'erreur s'il y en a une
   */
  getError() {
    return this.error;
  }

  /**
   * Réinitialiser le modèle
   */
  reset() {
    this.data = null;
    this.loaded = false;
    this.error = null;
  }

  /**
   * Gérer les erreurs
   */
  handleError(error) {
    this.error = error;
    this.loaded = false;
    console.error(`Erreur dans ${this.constructor.name}:`, error);
  }
}

