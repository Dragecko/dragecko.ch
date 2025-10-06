/**
 * Modèle de contact - Gestion des données de contact
 */
class ContactModel extends BaseModel {
  constructor() {
    super();
    this.contactInfo = {
      email: 'contact@dragecko.ch',
      timezone: 'Europe/Zurich',
      location: 'Suisse'
    };
    
    this.formFields = [
      { name: 'name', label: 'Nom', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'message', label: 'Message', type: 'textarea', required: true }
    ];
  }

  async load() {
    try {
      this.data = {
        contactInfo: this.contactInfo,
        formFields: this.formFields
      };
      this.loaded = true;
      this.error = null;
      return this.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  /**
   * Obtenir les informations de contact
   */
  getContactInfo() {
    return this.contactInfo;
  }

  /**
   * Obtenir les champs du formulaire
   */
  getFormFields() {
    return this.formFields;
  }

  /**
   * Valider les données du formulaire
   */
  validateFormData(formData) {
    const validationService = window.app?.getService('validation');
    if (!validationService) {
      return { isValid: false, errors: ['Service de validation non disponible'] };
    }
    
    return validationService.validateContactForm(formData);
  }

  /**
   * Traiter l'envoi du formulaire
   */
  async processFormSubmission(formData) {
    try {
      // Valider les données
      const validation = this.validateFormData(formData);
      if (!validation.isValid) {
        return {
          success: false,
          errors: validation.errors
        };
      }
      
      // Ici, vous pourriez ajouter la logique d'envoi d'email
      // Pour l'instant, on simule un envoi réussi
      await this.simulateEmailSending(formData);
      
      return {
        success: true,
        message: 'Message envoyé avec succès'
      };
    } catch (error) {
      console.error('Erreur lors du traitement du formulaire:', error);
      return {
        success: false,
        errors: ['Erreur lors de l\'envoi du message']
      };
    }
  }

  /**
   * Simuler l'envoi d'email (à remplacer par une vraie implémentation)
   */
  async simulateEmailSending(formData) {
    // Simulation d'un délai d'envoi
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('Email simulé envoyé:', {
      to: this.contactInfo.email,
      from: formData.email,
      subject: `Message de ${formData.name}`,
      message: formData.message
    });
  }

  /**
   * Obtenir les statistiques de contact
   */
  getContactStats() {
    return {
      email: this.contactInfo.email,
      timezone: this.contactInfo.timezone,
      location: this.contactInfo.location,
      formFieldsCount: this.formFields.length,
      requiredFieldsCount: this.formFields.filter(field => field.required).length
    };
  }

  /**
   * Mettre à jour les informations de contact
   */
  updateContactInfo(newInfo) {
    this.contactInfo = { ...this.contactInfo, ...newInfo };
    this.data = { ...this.data, contactInfo: this.contactInfo };
  }

  /**
   * Ajouter un champ au formulaire
   */
  addFormField(fieldData) {
    const { name, label, type, required = false } = fieldData;
    
    if (!name || !label || !type) {
      throw new Error('Données de champ incomplètes');
    }
    
    this.formFields.push({ name, label, type, required });
    this.data = { ...this.data, formFields: this.formFields };
  }

  /**
   * Supprimer un champ du formulaire
   */
  removeFormField(fieldName) {
    const index = this.formFields.findIndex(field => field.name === fieldName);
    if (index === -1) {
      throw new Error(`Champ ${fieldName} non trouvé`);
    }
    
    this.formFields.splice(index, 1);
    this.data = { ...this.data, formFields: this.formFields };
  }
}

