/**
 * Service de validation - Validation des données et formulaires
 */
class ValidationService {
  constructor() {
    this.rules = new Map();
    this.initDefaultRules();
  }

  initDefaultRules() {
    // Règles pour les noms
    this.rules.set('name', {
      required: true,
      minLength: 2,
      maxLength: 100,
      pattern: /^[a-zA-ZÀ-ÿ\s\-']+$/,
      message: 'Le nom doit contenir entre 2 et 100 caractères (lettres, espaces, tirets, apostrophes)'
    });

    // Règles pour les emails
    this.rules.set('email', {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      maxLength: 100,
      message: 'Veuillez saisir une adresse email valide'
    });

    // Règles pour les messages
    this.rules.set('message', {
      required: true,
      minLength: 10,
      maxLength: 1000,
      message: 'Le message doit contenir entre 10 et 1000 caractères'
    });

    // Règles pour les URLs
    this.rules.set('url', {
      required: false,
      pattern: /^https?:\/\/.+/,
      message: 'L\'URL doit commencer par http:// ou https://'
    });
  }

  /**
   * Valider une valeur selon une règle
   */
  validateField(value, ruleName) {
    const rule = this.rules.get(ruleName);
    if (!rule) {
      return { isValid: false, error: `Règle de validation '${ruleName}' non trouvée` };
    }

    // Vérifier si le champ est requis
    if (rule.required && (!value || value.trim() === '')) {
      return { isValid: false, error: 'Ce champ est requis' };
    }

    // Si le champ n'est pas requis et est vide, c'est valide
    if (!rule.required && (!value || value.trim() === '')) {
      return { isValid: true };
    }

    const trimmedValue = value.trim();

    // Vérifier la longueur minimale
    if (rule.minLength && trimmedValue.length < rule.minLength) {
      return { isValid: false, error: `Minimum ${rule.minLength} caractères requis` };
    }

    // Vérifier la longueur maximale
    if (rule.maxLength && trimmedValue.length > rule.maxLength) {
      return { isValid: false, error: `Maximum ${rule.maxLength} caractères autorisés` };
    }

    // Vérifier le pattern
    if (rule.pattern && !rule.pattern.test(trimmedValue)) {
      return { isValid: false, error: rule.message || 'Format invalide' };
    }

    return { isValid: true };
  }

  /**
   * Valider un objet de données
   */
  validateData(data, schema) {
    const errors = [];
    const validatedData = {};

    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field];
      const result = this.validateField(value, rules.rule || field);

      if (!result.isValid) {
        errors.push({
          field: field,
          error: result.error
        });
      } else {
        validatedData[field] = value;
      }
    }

    return {
      isValid: errors.length === 0,
      errors: errors,
      data: validatedData
    };
  }

  /**
   * Valider un formulaire de contact
   */
  validateContactForm(formData) {
    const schema = {
      name: { rule: 'name' },
      email: { rule: 'email' },
      message: { rule: 'message' }
    };

    return this.validateData(formData, schema);
  }

  /**
   * Valider les données de compétences
   */
  validateSkillData(skill) {
    if (!skill || typeof skill !== 'object') {
      return { isValid: false, error: 'Données de compétence invalides' };
    }

    const requiredFields = ['id', 'name', 'level', 'progress', 'description', 'icon'];
    const errors = [];

    // Vérifier les champs requis
    for (const field of requiredFields) {
      if (!(field in skill)) {
        errors.push(`Champ requis manquant: ${field}`);
      }
    }

    // Vérifier le type et la valeur de progress
    if (typeof skill.progress !== 'number' || skill.progress < 0 || skill.progress > 100) {
      errors.push('Le progrès doit être un nombre entre 0 et 100');
    }

    // Vérifier que l'ID est valide
    if (skill.id && !/^[a-zA-Z0-9-_]+$/.test(skill.id)) {
      errors.push('L\'ID de la compétence contient des caractères invalides');
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * Valider les données JSON d'un fichier
   */
  validateJsonFile(data, expectedStructure) {
    try {
      if (typeof data === 'string') {
        data = JSON.parse(data);
      }

      if (!data || typeof data !== 'object') {
        return { isValid: false, error: 'Données JSON invalides' };
      }

      // Vérifier la structure attendue
      if (expectedStructure) {
        for (const [key, type] of Object.entries(expectedStructure)) {
          if (!(key in data)) {
            return { isValid: false, error: `Propriété manquante: ${key}` };
          }
          
          if (typeof data[key] !== type) {
            return { isValid: false, error: `Type incorrect pour '${key}': attendu ${type}, reçu ${typeof data[key]}` };
          }
        }
      }

      return { isValid: true, data: data };
    } catch (error) {
      return { isValid: false, error: 'Erreur de parsing JSON: ' + error.message };
    }
  }

  /**
   * Ajouter une règle de validation personnalisée
   */
  addRule(ruleName, rule) {
    this.rules.set(ruleName, rule);
  }

  /**
   * Obtenir toutes les règles disponibles
   */
  getRules() {
    return Array.from(this.rules.keys());
  }
}

