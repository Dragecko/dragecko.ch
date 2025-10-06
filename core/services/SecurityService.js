/**
 * Service de sécurité - Gestion de la sécurité et validation
 */
class SecurityService {
  constructor() {
    this.allowedFileExtensions = ['.html', '.js', '.css', '.json'];
    this.maxContentLength = 10000; // 10KB max par contenu
  }

  /**
   * Échapper le HTML pour éviter les injections XSS
   */
  escapeHtml(text) {
    if (typeof text !== 'string') {
      return '';
    }
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Valider un nom de fichier pour éviter les injections de chemin
   */
  validateFileName(fileName) {
    if (typeof fileName !== 'string') return false;
    
    // Autoriser uniquement les caractères alphanumériques, tirets et underscores
    const validPattern = /^[a-zA-Z0-9-_]+$/;
    return validPattern.test(fileName) && fileName.length <= 50;
  }

  /**
   * Valider une URL pour éviter les injections
   */
  validateUrl(url) {
    if (typeof url !== 'string') return false;
    
    try {
      const urlObj = new URL(url);
      // Autoriser seulement les protocoles sécurisés
      return ['http:', 'https:', 'data:'].includes(urlObj.protocol);
    } catch {
      return false;
    }
  }

  /**
   * Valider les données d'un formulaire
   */
  validateFormData(formData) {
    const errors = [];
    
    // Vérifier chaque champ
    for (const [key, value] of formData.entries()) {
      if (typeof value !== 'string') {
        errors.push(`Le champ '${key}' doit être une chaîne de caractères`);
        continue;
      }
      
      // Vérifier la longueur
      if (value.length > 1000) {
        errors.push(`Le champ '${key}' est trop long (max 1000 caractères)`);
      }
      
      // Vérifier les caractères dangereux
      if (/<script|javascript:|on\w+=/i.test(value)) {
        errors.push(`Le champ '${key}' contient du contenu potentiellement dangereux`);
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * Valider les données JSON
   */
  validateJsonData(data, schema) {
    if (!data || typeof data !== 'object') {
      return { isValid: false, error: 'Données invalides' };
    }
    
    // Vérifier les champs requis
    if (schema.required) {
      for (const field of schema.required) {
        if (!(field in data)) {
          return { isValid: false, error: `Champ requis manquant: ${field}` };
        }
      }
    }
    
    // Vérifier les types
    if (schema.properties) {
      for (const [field, rules] of Object.entries(schema.properties)) {
        if (field in data) {
          const value = data[field];
          const expectedType = rules.type;
          
          if (expectedType === 'string' && typeof value !== 'string') {
            return { isValid: false, error: `Le champ '${field}' doit être une chaîne` };
          }
          
          if (expectedType === 'number' && typeof value !== 'number') {
            return { isValid: false, error: `Le champ '${field}' doit être un nombre` };
          }
          
          if (expectedType === 'boolean' && typeof value !== 'boolean') {
            return { isValid: false, error: `Le champ '${field}' doit être un booléen` };
          }
        }
      }
    }
    
    return { isValid: true };
  }

  /**
   * Nettoyer les données utilisateur
   */
  sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    
    return input
      .trim()
      .replace(/[<>]/g, '') // Supprimer les balises HTML
      .substring(0, this.maxContentLength); // Limiter la longueur
  }

  /**
   * Générer un token CSRF simple
   */
  generateCsrfToken() {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Vérifier un token CSRF
   */
  verifyCsrfToken(token, expectedToken) {
    return token === expectedToken;
  }
}

