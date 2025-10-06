// Main application JavaScript - Version MVC

// Année dynamique
document.addEventListener('DOMContentLoaded', function() {
  const yearElement = document.getElementById("year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
});

// La popup de développement est maintenant gérée par DevWarningService dans l'architecture MVC

// Contrôleur de formulaire de contact
const ContactController = {
  init() {
    const form = document.getElementById('contactForm');
    if (form) {
      form.addEventListener('submit', (e) => this.handleSubmit(e));
    }
  },

  // Fonction pour échapper le HTML
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  // Fonction pour valider les données du formulaire
  validateFormData(formData) {
    const name = formData.get('name')?.trim();
    const email = formData.get('email')?.trim();
    const message = formData.get('message')?.trim();
    
    // Validation basique
    if (!name || name.length < 2) {
      return { valid: false, error: 'Le nom doit contenir au moins 2 caractères.' };
    }
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { valid: false, error: 'Veuillez saisir une adresse email valide.' };
    }
    
    if (!message || message.length < 10) {
      return { valid: false, error: 'Le message doit contenir au moins 10 caractères.' };
    }
    
    // Vérifier la longueur maximale
    if (name.length > 100 || email.length > 100 || message.length > 1000) {
      return { valid: false, error: 'Un ou plusieurs champs dépassent la longueur maximale autorisée.' };
    }
    
    return { valid: true };
  },

  handleSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const validation = this.validateFormData(formData);
    
    if (!validation.valid) {
      // Afficher l'erreur de manière sécurisée
      const errorMessage = this.escapeHtml(validation.error);
      const existingError = document.querySelector('.form-error');
      
      if (existingError) {
        existingError.remove();
      }
      
      const errorDiv = document.createElement('div');
      errorDiv.className = 'form-error';
      errorDiv.style.cssText = 'color: #ef4444; margin-top: 10px; padding: 8px; background: rgba(239, 68, 68, 0.1); border-radius: 8px;';
      errorDiv.innerHTML = errorMessage;
      
      e.target.appendChild(errorDiv);
      return;
    }
    
    // Si la validation passe, permettre l'envoi du formulaire
    e.target.submit();
  }
};

// Initialisation de l'application MVC
document.addEventListener('DOMContentLoaded', function() {
  // L'application MVC est maintenant gérée par core/App.js
  // qui charge automatiquement tous les services et contrôleurs
  // La popup de développement est gérée par DevWarningService
});
