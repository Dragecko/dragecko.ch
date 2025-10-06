/**
 * Service de popup d'avertissement développement
 */
class DevWarningService {
  constructor() {
    this.STORAGE_KEY = "dev-warning-dismissed";
    this.VALID_VALUES = ["true", "false"];
    this.popup = null;
    this.closeBtn = null;
  }

  init() {
    this.popup = document.getElementById('devWarningPopup');
    this.closeBtn = document.getElementById('closeDevWarning');
    
    if (!this.popup) {
      console.warn('Popup d\'avertissement développement non trouvée');
      return;
    }

    // Vérifier si l'avertissement a déjà été fermé
    const dismissed = this.getDismissedStatus();
    if (dismissed) {
      // Si déjà fermé, masquer la popup
      this.popup.style.display = 'none';
      return;
    }

    // Ajouter les événements de fermeture
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Fermeture avec le bouton
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.closePopup());
    }

    // Fermeture en cliquant sur l'overlay
    if (this.popup) {
      this.popup.addEventListener('click', (e) => {
        if (e.target === this.popup) {
          this.closePopup();
        }
      });
    }

    // Fermeture avec la touche Échap
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closePopup();
      }
    });
  }

  // Récupérer le statut de fermeture de manière sécurisée
  getDismissedStatus() {
    try {
      const value = localStorage.getItem(this.STORAGE_KEY);
      return this.VALID_VALUES.includes(value) && value === 'true';
    } catch (error) {
      console.warn('Erreur lors de la lecture du localStorage:', error);
      return false;
    }
  }

  // Sauvegarder le statut de manière sécurisée
  setDismissedStatus(value) {
    try {
      const validValue = this.VALID_VALUES.includes(value) ? value : 'false';
      localStorage.setItem(this.STORAGE_KEY, validValue);
    } catch (error) {
      console.warn('Erreur lors de la sauvegarde du localStorage:', error);
    }
  }

  closePopup() {
    if (!this.popup) return;
    
    // Ajouter la classe d'animation de fermeture si elle existe
    if (this.popup.classList) {
      this.popup.classList.add('closing');
    }
    
    // Attendre la fin de l'animation avant de masquer
    setTimeout(() => {
      this.popup.style.display = 'none';
      // Sauvegarder que l'utilisateur a fermé la popup
      this.setDismissedStatus('true');
      console.log('Popup d\'avertissement développement fermée');
    }, 300);
  }

  // Méthode pour réinitialiser la popup (utile pour les tests)
  reset() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      if (this.popup) {
        this.popup.style.display = 'block';
        this.popup.classList.remove('closing');
      }
    } catch (error) {
      console.warn('Erreur lors de la réinitialisation de la popup:', error);
    }
  }
}
