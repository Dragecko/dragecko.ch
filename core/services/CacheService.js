/**
 * Service de cache - Gestion du cache des vues et données
 */
class CacheService {
  constructor() {
    this.cache = new Map();
    this.maxCacheSize = 50; // Nombre maximum d'éléments en cache
    this.defaultTtl = 5 * 60 * 1000; // 5 minutes par défaut
  }

  /**
   * Générer une clé de cache
   */
  generateKey(type, identifier) {
    return `${type}:${identifier}`;
  }

  /**
   * Vérifier si un élément est en cache et valide
   */
  has(key) {
    const item = this.cache.get(key);
    if (!item) return false;
    
    // Vérifier l'expiration
    if (item.expiresAt && Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }

  /**
   * Récupérer un élément du cache
   */
  get(key) {
    if (!this.has(key)) return null;
    
    const item = this.cache.get(key);
    return item.data;
  }

  /**
   * Stocker un élément dans le cache
   */
  set(key, data, ttl = this.defaultTtl) {
    // Nettoyer le cache si nécessaire
    this.cleanup();
    
    const item = {
      data: data,
      createdAt: Date.now(),
      expiresAt: ttl ? Date.now() + ttl : null
    };
    
    this.cache.set(key, item);
  }

  /**
   * Supprimer un élément du cache
   */
  delete(key) {
    return this.cache.delete(key);
  }

  /**
   * Vider tout le cache
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Nettoyer le cache (supprimer les éléments expirés)
   */
  cleanup() {
    const now = Date.now();
    const keysToDelete = [];
    
    for (const [key, item] of this.cache.entries()) {
      if (item.expiresAt && now > item.expiresAt) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => this.cache.delete(key));
    
    // Si le cache est encore trop grand, supprimer les plus anciens
    if (this.cache.size > this.maxCacheSize) {
      const entries = Array.from(this.cache.entries());
      entries.sort((a, b) => a[1].createdAt - b[1].createdAt);
      
      const toRemove = entries.slice(0, this.cache.size - this.maxCacheSize);
      toRemove.forEach(([key]) => this.cache.delete(key));
    }
  }

  /**
   * Obtenir les statistiques du cache
   */
  getStats() {
    const now = Date.now();
    let expired = 0;
    let valid = 0;
    
    for (const item of this.cache.values()) {
      if (item.expiresAt && now > item.expiresAt) {
        expired++;
      } else {
        valid++;
      }
    }
    
    return {
      total: this.cache.size,
      valid: valid,
      expired: expired,
      maxSize: this.maxCacheSize
    };
  }

  /**
   * Cache spécialisé pour les vues
   */
  cacheView(viewName, content) {
    const key = this.generateKey('view', viewName);
    this.set(key, content, 10 * 60 * 1000); // 10 minutes pour les vues
  }

  getCachedView(viewName) {
    const key = this.generateKey('view', viewName);
    return this.get(key);
  }

  /**
   * Cache spécialisé pour les données JSON
   */
  cacheData(dataType, identifier, data) {
    const key = this.generateKey(dataType, identifier);
    this.set(key, data, 5 * 60 * 1000); // 5 minutes pour les données
  }

  getCachedData(dataType, identifier) {
    const key = this.generateKey(dataType, identifier);
    return this.get(key);
  }
}

