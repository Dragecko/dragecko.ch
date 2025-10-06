/**
 * Composant SkillsTreeMap - Arbre de compétences interactif
 * Utilisation: new SkillsTreeMap(container, options)
 */
class SkillsTreeMap {
  constructor(containerId, options = {}) {
    this.containerId = containerId;
    this.options = {
      dataUrl: './models/skills.json',
      showControls: true,
      showMinimap: true,
      showInstructions: true,
      height: '70vh',
      nodeWidth: 220,
      nodeHeight: 280,
      ...options
    };
    
    this.skillTree = null;
    this.scale = 1;
    this.translateX = 0;
    this.translateY = 0;
    this.isDragging = false;
    this.lastX = 0;
    this.lastY = 0;
    
    this.init();
  }

  // Fonction pour échapper le HTML
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Fonction pour valider les données des compétences
  validateSkillData(skill) {
    if (!skill || typeof skill !== 'object') return false;
    
    const requiredFields = ['id', 'name', 'level', 'progress', 'description', 'icon'];
    for (const field of requiredFields) {
      if (typeof skill[field] !== 'string' && typeof skill[field] !== 'number') {
        return false;
      }
    }
    
    // Valider que progress est un nombre entre 0 et 100
    if (typeof skill.progress !== 'number' || skill.progress < 0 || skill.progress > 100) {
      return false;
    }
    
    return true;
  }

  async init() {
    try {
      const response = await fetch(this.options.dataUrl);
      const skillsData = await response.json();
      
      // Valider les données reçues
      if (!skillsData || !skillsData.skillTree) {
        throw new Error('Structure de données invalide');
      }
      
      // Valider chaque compétence
      for (const [skillId, skill] of Object.entries(skillsData.skillTree)) {
        if (!this.validateSkillData(skill)) {
          console.warn(`Compétence invalide ignorée: ${skillId}`);
          delete skillsData.skillTree[skillId];
        }
      }
      
      this.skillTree = skillsData.skillTree;
      this.calculatePositions();
      this.render();
      this.initInteractiveControls();
      this.animateProgressBars();
    } catch (error) {
      console.error('Erreur lors du chargement des compétences:', error);
      this.showError();
    }
  }

  calculatePositions() {
    const { nodeWidth, nodeHeight } = this.options;
    
    // Grouper les compétences par tier
    const tiers = {};
    Object.values(this.skillTree).forEach(skill => {
      if (!tiers[skill.tier]) tiers[skill.tier] = [];
      tiers[skill.tier].push(skill);
    });
    
    // Calculer les positions pour chaque tier
    Object.keys(tiers).forEach(tierLevel => {
      const tierSkills = tiers[tierLevel];
      const tierY = parseInt(tierLevel) * nodeHeight + 100;
      
      // Trier par position
      tierSkills.sort((a, b) => a.position - b.position);
      
      // Calculer la largeur totale nécessaire
      const totalWidth = tierSkills.length * nodeWidth;
      const startX = (2400 - totalWidth) / 2; // Centrer horizontalement
      
      // Assigner les positions
      tierSkills.forEach((skill, index) => {
        skill.x = startX + (index * nodeWidth);
        skill.y = tierY;
      });
    });
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) {
      console.error(`Container ${this.containerId} not found`);
      return;
    }

    const html = `
      <div class="skills-tree-map" style="height: ${this.options.height}">
        <div class="skill-tree-viewport" id="skillTreeViewport-${this.containerId}">
          <div class="skill-tree" id="skillTree-${this.containerId}">
            <svg class="skill-connections" width="100%" height="100%">
              ${this.generateConnections()}
            </svg>
            ${Object.values(this.skillTree).map(skill => this.createSkillNode(skill)).join('')}
          </div>
          
          ${this.options.showControls ? this.renderControls() : ''}
          ${this.options.showMinimap ? this.renderMinimap() : ''}
          ${this.options.showInstructions ? this.renderInstructions() : ''}
        </div>
      </div>
    `;

    container.innerHTML = html;
  }

  renderControls() {
    return `
      <div class="skill-tree-controls">
        <div class="control-btn" id="zoomIn-${this.containerId}" title="Zoom In">+</div>
        <div class="control-btn" id="zoomOut-${this.containerId}" title="Zoom Out">−</div>
        <div class="control-btn" id="resetView-${this.containerId}" title="Reset View">⌂</div>
      </div>
    `;
  }

  renderMinimap() {
    return `
      <div class="skill-minimap">
        <div class="minimap-nodes" id="minimapNodes-${this.containerId}">
          ${Object.values(this.skillTree).map(skill => this.createMinimapNode(skill)).join('')}
        </div>
        <div class="minimap-viewport" id="minimapViewport-${this.containerId}"></div>
      </div>
    `;
  }

  renderInstructions() {
    return `
      <div class="navigation-help">
        <h4>Navigation</h4>
        <ul>
          <li>Glisser pour déplacer</li>
          <li>Molette pour zoomer</li>
          <li>Clic sur minimap pour naviguer</li>
          <li>⌂ pour centrer</li>
        </ul>
      </div>
    `;
  }

  createSkillNode(skill) {
    // Valider les données avant de créer le nœud
    if (!this.validateSkillData(skill)) {
      return '';
    }
    
    const lockedClass = skill.unlocked ? 'unlocked' : 'locked';
    const levelClass = `skill-level-${this.escapeHtml(skill.level.toLowerCase())}`;
    
    // Échapper toutes les données utilisateur
    const escapedId = this.escapeHtml(skill.id);
    const escapedLevel = this.escapeHtml(skill.level);
    const escapedIcon = this.escapeHtml(skill.icon);
    const escapedName = this.escapeHtml(skill.name);
    const escapedProgress = Math.max(0, Math.min(100, skill.progress)); // S'assurer que progress est entre 0 et 100
    const escapedDescription = this.escapeHtml(skill.description);
    
    return `
      <div class="skill-node ${lockedClass}" 
           style="left: ${skill.x}px; top: ${skill.y}px;"
           data-skill-id="${escapedId}">
        <div class="skill-level-badge ${levelClass}">${escapedLevel}</div>
        <div class="skill-icon">${escapedIcon}</div>
        <div class="skill-name">${escapedName}</div>
        <div class="skill-progress">
          <div class="skill-progress-fill" data-progress="${escapedProgress}" style="width: 0%"></div>
        </div>
        <div class="skill-progress-text">${escapedProgress}%</div>
        <div class="skill-description">${escapedDescription}</div>
      </div>
    `;
  }

  createMinimapNode(skill) {
    const lockedClass = skill.unlocked ? '' : 'locked';
    return `
      <div class="minimap-node ${lockedClass}" 
           style="left: ${(skill.x / 2400) * 100}%; top: ${(skill.y / 1600) * 100}%;">
      </div>
    `;
  }

  generateConnections() {
    let connections = '';
    
    Object.values(this.skillTree).forEach(skill => {
      if (skill.children && skill.children.length > 0) {
        skill.children.forEach(childId => {
          const child = this.skillTree[childId];
          if (child) {
            // Calculer les positions des connexions (centre des nœuds)
            const parentX = skill.x + 100; // Centre du nœud (200px/2)
            const parentY = skill.y + 70;  // Centre vertical du nœud
            const childX = child.x + 100;
            const childY = child.y + 70;
            
            connections += `
              <line class="skill-connection"
                    x1="${parentX}" y1="${parentY}"
                    x2="${childX}" y2="${childY}"
                    stroke-opacity="${child.unlocked ? '0.6' : '0.2'}" />
            `;
          }
        });
      }
    });
    
    return connections;
  }

  initInteractiveControls() {
    const viewport = document.getElementById(`skillTreeViewport-${this.containerId}`);
    const tree = document.getElementById(`skillTree-${this.containerId}`);
    const minimap = document.getElementById(`minimapViewport-${this.containerId}`);
    
    if (!viewport || !tree) return;

    // Centrer sur le nœud racine au démarrage
    const rootNode = this.skillTree.root;
    if (rootNode) {
      this.translateX = viewport.clientWidth / 2 - rootNode.x;
      this.translateY = viewport.clientHeight / 2 - rootNode.y;
      this.updateTransform();
      if (minimap) this.updateMinimap(minimap, viewport);
    }

    // Gestion du pan (glisser-déposer)
    viewport.addEventListener('mousedown', (e) => {
      if (e.target === viewport || e.target === tree) {
        this.isDragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        viewport.style.cursor = 'grabbing';
      }
    });

    document.addEventListener('mousemove', (e) => {
      if (this.isDragging) {
        const deltaX = e.clientX - this.lastX;
        const deltaY = e.clientY - this.lastY;
        this.translateX += deltaX;
        this.translateY += deltaY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        
        this.updateTransform();
        if (minimap) this.updateMinimap(minimap, viewport);
      }
    });

    document.addEventListener('mouseup', () => {
      this.isDragging = false;
      viewport.style.cursor = 'grab';
    });

    // Gestion du zoom avec la molette
    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      const newScale = Math.max(0.3, Math.min(2, this.scale * delta));
      
      if (newScale !== this.scale) {
        const rect = viewport.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        this.translateX = mouseX - (mouseX - this.translateX) * (newScale / this.scale);
        this.translateY = mouseY - (mouseY - this.translateY) * (newScale / this.scale);
        this.scale = newScale;
        
        this.updateTransform();
        if (minimap) this.updateMinimap(minimap, viewport);
      }
    });

    // Contrôles de zoom
    const zoomIn = document.getElementById(`zoomIn-${this.containerId}`);
    const zoomOut = document.getElementById(`zoomOut-${this.containerId}`);
    const resetView = document.getElementById(`resetView-${this.containerId}`);

    if (zoomIn) {
      zoomIn.addEventListener('click', () => {
        this.scale = Math.min(2, this.scale * 1.2);
        this.updateTransform();
        if (minimap) this.updateMinimap(minimap, viewport);
      });
    }

    if (zoomOut) {
      zoomOut.addEventListener('click', () => {
        this.scale = Math.max(0.3, this.scale * 0.8);
        this.updateTransform();
        if (minimap) this.updateMinimap(minimap, viewport);
      });
    }

    if (resetView) {
      resetView.addEventListener('click', () => {
        this.scale = 1;
        this.translateX = viewport.clientWidth / 2 - rootNode.x;
        this.translateY = viewport.clientHeight / 2 - rootNode.y;
        this.updateTransform();
        if (minimap) this.updateMinimap(minimap, viewport);
      });
    }

    // Navigation par minimap
    const minimapNodes = document.getElementById(`minimapNodes-${this.containerId}`);
    if (minimapNodes) {
      minimapNodes.addEventListener('click', (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        
        this.translateX = viewport.clientWidth / 2 - x * 2400 * this.scale;
        this.translateY = viewport.clientHeight / 2 - y * 1600 * this.scale;
        
        this.updateTransform();
        if (minimap) this.updateMinimap(minimap, viewport);
      });
    }
  }

  updateTransform() {
    const tree = document.getElementById(`skillTree-${this.containerId}`);
    if (tree) {
      tree.style.transform = `translate(${this.translateX}px, ${this.translateY}px) scale(${this.scale})`;
    }
  }

  updateMinimap(minimap, viewport) {
    const viewportWidth = viewport.clientWidth;
    const viewportHeight = viewport.clientHeight;
    const minimapWidth = 200;
    const minimapHeight = 130;
    
    const viewWidth = (viewportWidth / this.scale) / 2400 * minimapWidth;
    const viewHeight = (viewportHeight / this.scale) / 1600 * minimapHeight;
    const viewX = (-this.translateX / this.scale) / 2400 * minimapWidth;
    const viewY = (-this.translateY / this.scale) / 1600 * minimapHeight;
    
    minimap.style.width = `${viewWidth}px`;
    minimap.style.height = `${viewHeight}px`;
    minimap.style.left = `${viewX}px`;
    minimap.style.top = `${viewY}px`;
  }

  animateProgressBars() {
    setTimeout(() => {
      const progressBars = document.querySelectorAll(`#${this.containerId} .skill-progress-fill`);
      progressBars.forEach((bar, index) => {
        setTimeout(() => {
          bar.style.width = bar.dataset.progress + '%';
        }, index * 100);
      });
    }, 500);
  }

  showError() {
    const container = document.getElementById(this.containerId);
    if (container) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px; color: var(--dim);">
          <div style="font-size: 24px; margin-bottom: 10px;">⚠️</div>
          <p>Erreur lors du chargement des compétences</p>
          <button class="btn" id="retry-skills-${this.containerId}">Réessayer</button>
        </div>
      `;
      
      // Ajouter l'événement de manière sécurisée
      const retryButton = document.getElementById(`retry-skills-${this.containerId}`);
      if (retryButton) {
        retryButton.addEventListener('click', () => {
          this.init();
        });
      }
    }
  }

  // API publique pour contrôler le composant
  zoomIn() {
    this.scale = Math.min(2, this.scale * 1.2);
    this.updateTransform();
  }

  zoomOut() {
    this.scale = Math.max(0.3, this.scale * 0.8);
    this.updateTransform();
  }

  resetView() {
    const viewport = document.getElementById(`skillTreeViewport-${this.containerId}`);
    const rootNode = this.skillTree.root;
    if (viewport && rootNode) {
      this.scale = 1;
      this.translateX = viewport.clientWidth / 2 - rootNode.x;
      this.translateY = viewport.clientHeight / 2 - rootNode.y;
      this.updateTransform();
    }
  }

  // Méthode pour mettre à jour les données
  async updateData(newDataUrl) {
    this.options.dataUrl = newDataUrl;
    await this.init();
  }

  // Méthode pour nettoyer le composant
  destroy() {
    try {
      const container = document.getElementById(this.containerId);
      if (container) {
        // Vider le conteneur
        container.innerHTML = '';
      }
      
      // Réinitialiser les propriétés
      this.skillTree = null;
      this.scale = 1;
      this.translateX = 0;
      this.translateY = 0;
      this.isDragging = false;
      
      console.log('SkillsTreeMap détruit avec succès');
    } catch (error) {
      console.error('Erreur lors de la destruction de SkillsTreeMap:', error);
    }
  }
}

// Export pour utilisation
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SkillsTreeMap;
}
if (typeof window !== 'undefined') {
  window.SkillsTreeMap = SkillsTreeMap;
}
