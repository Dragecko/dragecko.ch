/**
 * Contrôleur de contact - Gestion du formulaire de contact
 */
class ContactController extends BaseController {
  constructor(contactModel, validationService) {
    super(contactModel, null);
    this.validation = validationService;
  }

  /**
   * Afficher la page de contact
   */
  async showContact() {
    try {
      this.hideAllSections();
      
      const content = await this.loadView('contact');
      this.injectViewContent('contact', content);
      
      // Initialiser le formulaire
      this.initializeContactForm();
      
      console.log('Page Contact chargée');
    } catch (error) {
      console.error('Erreur lors du chargement de la page Contact:', error);
      this.showViewError('contact', error);
    }
  }

  /**
   * Initialiser le formulaire de contact
   */
  initializeContactForm() {
    const form = document.getElementById('contactForm');
    if (form) {
      form.addEventListener('submit', (e) => this.handleFormSubmit(e));
    }
  }

  /**
   * Gérer la soumission du formulaire
   */
  async handleFormSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    
    try {
      // Valider les données
      const validation = this.model.validateFormData(formData);
      
      if (!validation.isValid) {
        this.showFormErrors(validation.errors);
        return;
      }
      
      // Afficher l'état de chargement
      this.showLoadingState();
      
      // Traiter l'envoi
      const result = await this.model.processFormSubmission(formData);
      
      if (result.success) {
        this.showSuccessMessage(result.message);
        event.target.reset();
      } else {
        this.showFormErrors(result.errors);
      }
    } catch (error) {
      console.error('Erreur lors de la soumission du formulaire:', error);
      this.showFormErrors(['Erreur lors de l\'envoi du message']);
    } finally {
      this.hideLoadingState();
    }
  }

  /**
   * Afficher les erreurs du formulaire
   */
  showFormErrors(errors) {
    // Supprimer les erreurs existantes
    this.clearFormErrors();
    
    // Afficher les nouvelles erreurs
    const form = document.getElementById('contactForm');
    if (form) {
      const errorContainer = document.createElement('div');
      errorContainer.className = 'form-errors';
      errorContainer.style.cssText = 'margin-top: 15px; padding: 10px; background: rgba(239, 68, 68, 0.1); border-radius: 8px; color: #ef4444;';
      
      const errorList = document.createElement('ul');
      errorList.style.cssText = 'margin: 0; padding-left: 20px;';
      
      errors.forEach(error => {
        const li = document.createElement('li');
        li.textContent = this.security ? this.security.escapeHtml(error) : error;
        errorList.appendChild(li);
      });
      
      errorContainer.appendChild(errorList);
      form.appendChild(errorContainer);
    }
  }

  /**
   * Effacer les erreurs du formulaire
   */
  clearFormErrors() {
    const existingErrors = document.querySelector('.form-errors');
    if (existingErrors) {
      existingErrors.remove();
    }
  }

  /**
   * Afficher l'état de chargement
   */
  showLoadingState() {
    const submitButton = document.querySelector('#contactForm button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Envoi en cours...';
    }
  }

  /**
   * Masquer l'état de chargement
   */
  hideLoadingState() {
    const submitButton = document.querySelector('#contactForm button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = 'Envoyer';
    }
  }

  /**
   * Afficher le message de succès
   */
  showSuccessMessage(message) {
    this.clearFormErrors();
    
    const form = document.getElementById('contactForm');
    if (form) {
      const successContainer = document.createElement('div');
      successContainer.className = 'form-success';
      successContainer.style.cssText = 'margin-top: 15px; padding: 10px; background: rgba(34, 197, 94, 0.1); border-radius: 8px; color: #22c55e;';
      successContainer.textContent = this.security ? this.security.escapeHtml(message) : message;
      
      form.appendChild(successContainer);
      
      // Supprimer le message après 5 secondes
      setTimeout(() => {
        successContainer.remove();
      }, 5000);
    }
  }

  /**
   * Obtenir les informations de contact
   */
  getContactInfo() {
    return this.model.getContactInfo();
  }

  /**
   * Obtenir les champs du formulaire
   */
  getFormFields() {
    return this.model.getFormFields();
  }
}

