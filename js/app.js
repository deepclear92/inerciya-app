/* ============================================
   INERCIYA — Application principale
   Router hash-based, initialisation, rendu
   ============================================ */

/**
 * Module principal de l'application INERCIYA
 * Gère le routage SPA et l'initialisation des écrans
 * @namespace App
 */
const App = {
  /** @type {string|null} Route actuelle */
  currentRoute: null,

  /** @type {string|null} ID intervention en cours d'édition */
  currentInterventionId: null,

  /**
   * Initialise l'application
   * Configure EmailJS, vérifie le rôle, démarre le router
   */
  init() {
    // Initialiser EmailJS
    try {
      Email.init();
    } catch (e) {
      console.warn('EmailJS non disponible:', e.message);
    }

    // Injecter les données de démo si localStorage est vide
    const interventions = Storage.getAll('interventions');
    if (interventions.length === 0) {
      Storage.seedDemoData();
    }

    // Configurer le router
    this.setupRouter();

    // Délégation globale des clics — gère tous les boutons d'action via data-action ou ID
    this.setupGlobalClickDelegation();

    // Écouter les changements de hash
    window.addEventListener('hashchange', () => this.handleRoute());

    // Route initiale
    this.handleRoute();
  },

  /**
   * Configure la délégation globale des clics
   * Gère tous les boutons d'action de l'app via une seule écoute sur document
   */
  setupGlobalClickDelegation() {
    document.addEventListener('click', (e) => {
      const target = e.target;

      // Login — Technicien
      if (target.closest('#btn-login-technicien')) {
        Auth.setRole('technicien');
        App.navigateTo('#/technicien/nouveau');
        return;
      }
      // Login — Secrétaire
      if (target.closest('#btn-login-secretaire')) {
        Auth.setRole('secretaire');
        App.navigateTo('#/secretaire/dashboard');
        return;
      }
      // Sauvegarder brouillon
      if (target.closest('#btn-sauvegarder')) {
        App.saveDraft();
        return;
      }
      // Envoyer rapport
      if (target.closest('#btn-envoyer')) {
        App.sendReport();
        return;
      }
      // Photos — naviguer
      if (target.closest('#btn-go-photos')) {
        App.saveCurrentFormState();
        App.navigateTo('#/technicien/photos/' + App.getCurrentInterventionId());
        return;
      }
      // Signature — naviguer
      if (target.closest('#btn-go-signature')) {
        App.saveCurrentFormState();
        App.navigateTo('#/technicien/signature/' + App.getCurrentInterventionId());
        return;
      }
      // Photos — valider
      if (target.closest('#btn-photos-valider, #btn-photos-validate')) {
        const id = App.currentInterventionId;
        App.navigateTo(id ? '#/technicien/edit/' + id : '#/technicien/nouveau');
        return;
      }
      // Photos — annuler
      if (target.closest('#btn-photos-annuler, #btn-photos-cancel')) {
        const id = App.currentInterventionId;
        App.navigateTo(id ? '#/technicien/edit/' + id : '#/technicien/nouveau');
        return;
      }
      // Signature — effacer
      if (target.closest('#btn-signature-effacer, #btn-signature-clear')) {
        Signature.clear();
        return;
      }
      // Signature — valider
      if (target.closest('#btn-signature-valider, #btn-signature-validate')) {
        if (Signature.isEmpty()) {
          Utils.showToast('Veuillez signer avant de valider', 'warning');
          return;
        }
        const sigData = Signature.save();
        Intervention.update(App.currentInterventionId, {
          signatureClient: sigData,
          signatureDate: new Date().toISOString()
        });
        Signature.destroy();
        Utils.showToast('Signature enregistrée', 'success');
        App.navigateTo('#/technicien/edit/' + App.currentInterventionId);
        return;
      }
      // Ajouter pièce
      if (target.closest('#btn-ajouter-piece, #btn-add-piece')) {
        App.addPieceRow();
        return;
      }
      // Supprimer pièce
      if (target.closest('.btn-delete-piece')) {
        const row = target.closest('tr, .piece-row');
        if (row) {
          row.remove();
          App.recalculateTotals();
        }
        return;
      }
      // Historique — carte intervention
      const card = target.closest('.intervention-card[data-id], .historique-card[data-id]');
      if (card) {
        const id = card.getAttribute('data-id');
        if (id) App.navigateTo('#/technicien/edit/' + id);
        return;
      }
      // Logout
      if (target.closest('#btn-logout')) {
        Auth.logout();
        return;
      }
      // Menu hamburger
      if (target.closest('#btn-menu')) {
        const menu = document.getElementById('nav-menu');
        if (menu) {
          menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
        }
        return;
      }
    });
  },

  /**
   * Configure le router et définit les routes disponibles
   */
  setupRouter() {
    this.routes = {
      '/login': {
        render: () => Templates.loginPage(),
        init: () => this.initLoginPage()
      },
      '/technicien/nouveau': {
        render: () => Templates.technicienForm(),
        init: () => this.initTechnicienForm()
      },
      '/technicien/edit': {
        render: (params) => {
          const intervention = Intervention.getById(params.id);
          return Templates.technicienForm(intervention);
        },
        init: (params) => this.initTechnicienForm(params.id)
      },
      '/technicien/photos': {
        render: (params) => Templates.photosPage(params.id),
        init: (params) => this.initPhotosPage(params.id)
      },
      '/technicien/signature': {
        render: (params) => Templates.signaturePage(params.id),
        init: (params) => this.initSignaturePage(params.id)
      },
      '/technicien/historique': {
        render: () => {
          const interventions = Intervention.list();
          return Templates.historiquePage(interventions);
        },
        init: () => this.initHistoriquePage()
      },
      '/secretaire/dashboard': {
        render: () => Templates.dashboardPage(),
        init: () => Dashboard.init()
      },
      '/secretaire/intervention': {
        render: (params) => {
          // Redirige vers le dashboard et ouvre le modal
          return Templates.dashboardPage();
        },
        init: (params) => {
          Dashboard.init();
          setTimeout(() => Dashboard.openDetails(params.id), 300);
        }
      },
      '/secretaire/edit': {
        render: (params) => {
          const intervention = Storage.getById('interventions', params.id);
          return Templates.secretaireEditForm(intervention);
        },
        init: (params) => this.initSecretaireEditForm(params.id)
      },
      '/secretaire/devis': {
        render: (params) => {
          /* params.id peut etre soit l'ID intervention soit l'ID devis existant */
          const existingDevis = Storage.getById('devis', params.id);
          if (existingDevis) {
            const intervention = Storage.getById('interventions', existingDevis.interventionId);
            return Templates.devisForm(intervention || {}, existingDevis);
          }
          const intervention = Storage.getById('interventions', params.id);
          return Templates.devisForm(intervention);
        },
        init: (params) => this.initDevisForm(params.id)
      },
      '/secretaire/facture': {
        render: (params) => {
          const existingFacture = Storage.getById('factures', params.id);
          if (existingFacture) {
            const intervention = Storage.getById('interventions', existingFacture.interventionId);
            return Templates.factureForm(intervention || {}, existingFacture);
          }
          const intervention = Storage.getById('interventions', params.id);
          return Templates.factureForm(intervention);
        },
        init: (params) => this.initFactureForm(params.id)
      },
      '/secretaire/devis-list': {
        render: () => Templates.devisListPage(),
        init: () => this.initDevisListPage()
      },
      '/secretaire/factures-list': {
        render: () => Templates.facturesListPage(),
        init: () => this.initFacturesListPage()
      }
    };
  },

  /**
   * Gère le changement de route
   */
  handleRoute() {
    const { path, params } = Utils.parseRoute();

    // Route par défaut
    if (!path || path === '/') {
      const role = Auth.getRole();
      if (role && !Auth.isExpired()) {
        this.navigateTo(role === 'technicien' ? '#/technicien/nouveau' : '#/secretaire/dashboard');
      } else {
        this.navigateTo('#/login');
      }
      return;
    }

    // Vérification d'authentification (sauf login)
    if (path !== '/login') {
      if (!Auth.getRole() || Auth.isExpired()) {
        this.navigateTo('#/login');
        return;
      }
    }

    // Trouver la route correspondante
    const route = this.findRoute(path);
    if (route) {
      this.renderRoute(route, params);
    } else {
      // Route 404 — retour au login
      this.navigateTo('#/login');
    }
  },

  /**
   * Trouve la configuration de route correspondant au chemin
   * @param {string} path - Chemin de la route
   * @returns {Object|null} Configuration de la route
   */
  findRoute(path) {
    // Essayer correspondance exacte
    if (this.routes[path]) {
      return { config: this.routes[path], params: {} };
    }

    // Essayer correspondance avec paramètres
    for (const [routePath, config] of Object.entries(this.routes)) {
      const routeParts = routePath.split('/');
      const pathParts = path.split('/');

      // Vérifier si les parties fixes correspondent
      if (routeParts.length + 1 === pathParts.length) {
        const basePath = pathParts.slice(0, routeParts.length).join('/');
        if (basePath === routePath) {
          return {
            config,
            params: { id: pathParts[pathParts.length - 1] }
          };
        }
      }
    }

    return null;
  },

  /**
   * Navigue vers un hash donné
   * @param {string} hash - Hash cible (ex: '#/technicien/nouveau')
   */
  navigateTo(hash) {
    window.location.hash = hash;
  },

  /**
   * Rend une route dans le conteneur principal
   * @param {Object} route - Configuration de la route
   * @param {Object} params - Paramètres de la route
   */
  renderRoute(route, params) {
    const app = document.getElementById('app');
    if (!app) return;

    try {
      // Générer le HTML
      const html = route.config.render(params);
      app.innerHTML = html;

      // Initialiser les listeners
      if (route.config.init) {
        route.config.init(params);
      }

      // Scroll en haut
      window.scrollTo(0, 0);
    } catch (error) {
      console.error('Erreur de rendu:', error);
      app.innerHTML = `
        <div class="page-content">
          <div class="container text-center" style="padding-top: 100px;">
            <h2 style="color: var(--color-danger);">Erreur</h2>
            <p class="text-muted mt-md">Une erreur est survenue lors du chargement de la page.</p>
            <button class="btn btn-primary mt-lg" onclick="App.navigateTo('#/login')">Retour à l'accueil</button>
          </div>
        </div>
      `;
    }
  },

  /**
   * Initialise la page de sélection de rôle
   */
  /** @type {boolean} Indique si le handler global login a été attaché */
  _loginHandlerAttached: false,

  initLoginPage() {
    // Utiliser la délégation au niveau document (une seule fois)
    if (!this._loginHandlerAttached) {
      this._loginHandlerAttached = true;
      document.addEventListener('click', (e) => {
        // Technicien
        if (e.target.closest && e.target.closest('#btn-login-technicien, [data-role="technicien"]')) {
          e.preventDefault();
          e.stopPropagation();
          Auth.setRole('technicien');
          App.navigateTo('#/technicien/nouveau');
          return;
        }
        // Secrétaire
        if (e.target.closest && e.target.closest('#btn-login-secretaire, [data-role="secretaire"]')) {
          e.preventDefault();
          e.stopPropagation();
          Auth.setRole('secretaire');
          App.navigateTo('#/secretaire/dashboard');
          return;
        }
      });
    }
  },

  /**
   * Initialise le formulaire technicien
   * @param {string} [interventionId] - ID de l'intervention à modifier
   */
  /**
   * Mapping des IDs du formulaire — templates.js utilise des IDs préfixés "field-"
   * Cette table permet de résoudre les deux conventions
   */
  _fieldId(name) {
    const map = {
      'numero-intervention': 'field-numero',
      'date-intervention': 'field-date',
      'technicien-nom': 'field-technicien',
      'type-intervention': 'field-type',
      'client-nom': 'field-client-nom',
      'client-adresse': 'field-client-adresse',
      'client-cp': 'field-client-cp',
      'client-ville': 'field-client-ville',
      'client-tel': 'field-client-telephone',
      'client-email': 'field-client-email',
      'constat': 'field-constat',
      'travaux-effectues': 'field-travaux-effectues',
      'travaux-prevoir': 'field-travaux-prevoir',
      'description': 'field-constat',
      'equip-type': 'field-equip-type',
      'equip-marque': 'field-equip-marque',
      'equip-modele': 'field-equip-modele',
      'equip-serie': 'field-equip-serie',
      'heures-mo': 'field-heures-mo',
      'taux-horaire': 'field-taux-horaire',
      'pieces-tbody': 'pieces-body',
      'btn-add-piece': 'btn-ajouter-piece',
      'btn-photos': 'btn-go-photos',
      'btn-signature': 'btn-go-signature',
      'btn-save-draft': 'btn-sauvegarder',
      'btn-send-report': 'btn-envoyer',
      'total-pieces': 'total-pieces-ht',
      'total-mo': 'total-mo-ht',
      'photos-counter': 'photos-counter',
    };
    // Essayer le mapping, sinon l'ID original
    return document.getElementById(map[name]) || document.getElementById(name);
  },

  initTechnicienForm(interventionId) {
    this.currentInterventionId = interventionId || null;

    // Pré-remplir le nom du technicien depuis le localStorage
    const savedName = Storage.get('technicien_nom');
    const techInput = this._fieldId('technicien-nom');
    if (savedName && techInput && !techInput.value) {
      techInput.value = savedName;
    }

    // Mode édition : re-set la date via JS après un tick (innerHTML datetime-local quirk)
    if (interventionId) {
      const iv = Intervention.getById(interventionId);
      if (iv && iv.date) {
        const dateInput = this._fieldId('date-intervention');
        if (dateInput) {
          const d = new Date(iv.date);
          if (!isNaN(d.getTime())) {
            const pad = n => n < 10 ? '0' + n : '' + n;
            const val = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
            dateInput.value = val;
            // Deferred set for browsers that reset datetime-local after innerHTML
            setTimeout(() => { dateInput.value = val; }, 0);
          }
        }
      }
    }

    // Générer le numéro d'intervention si nouveau
    if (!interventionId) {
      const numInput = this._fieldId('numero-intervention');
      if (numInput && !numInput.value) {
        const nextNum = Storage.getNextNumber('intervention');
        numInput.value = nextNum;
      }
    }

    // Toggle des sections accordéon (support templates.js toggle-equipement)
    document.querySelectorAll('.section-header').forEach(header => {
      header.addEventListener('click', () => header.classList.toggle('collapsed'));
    });
    const toggleEquip = document.getElementById('toggle-equipement');
    if (toggleEquip) {
      toggleEquip.addEventListener('click', () => {
        const sec = document.getElementById('section-equipement');
        if (sec) sec.style.display = sec.style.display === 'none' ? '' : 'none';
      });
    }

    // Gestion des pièces dynamiques
    this.initPiecesTable();

    // Calculs en temps réel
    this.setupRealTimeCalculations();

    // Bouton "Retour" en haut du formulaire
    const retourBtn = document.getElementById('btn-retour-tech');
    if (retourBtn) {
      retourBtn.addEventListener('click', () => this._handleRetourTechnicien(interventionId));
    }

    // Bouton "Abandonner" dans la barre d'actions
    const abandonBtn = document.getElementById('btn-abandonner');
    if (abandonBtn) {
      abandonBtn.addEventListener('click', () => this._handleAbandonner(interventionId));
    }

    // Navigation vers photos
    const photosBtn = this._fieldId('btn-photos');
    if (photosBtn) {
      photosBtn.addEventListener('click', () => {
        this.saveCurrentFormState();
        const id = this.getCurrentInterventionId();
        this.navigateTo(`#/technicien/photos/${id}`);
      });
    }

    // Navigation vers signature
    const signatureBtn = this._fieldId('btn-signature');
    if (signatureBtn) {
      signatureBtn.addEventListener('click', () => {
        this.saveCurrentFormState();
        const id = this.getCurrentInterventionId();
        this.navigateTo(`#/technicien/signature/${id}`);
      });
    }

    // Sauvegarder brouillon
    const saveDraftBtn = this._fieldId('btn-save-draft');
    if (saveDraftBtn) {
      saveDraftBtn.addEventListener('click', () => this.saveDraft());
    }

    // Envoyer le rapport
    const sendBtn = this._fieldId('btn-send-report');
    if (sendBtn) {
      sendBtn.addEventListener('click', () => this.sendReport());
    }

    // Menu hamburger (support both class and id selectors)
    const menuBtn = document.querySelector('.navbar-menu-btn') || document.getElementById('btn-menu');
    const menuLinks = document.querySelector('.navbar-links') || document.getElementById('nav-menu');
    if (menuBtn && menuLinks) {
      menuBtn.addEventListener('click', () => {
        const isHidden = menuLinks.style.display === 'none' || !menuLinks.style.display;
        menuLinks.style.display = isHidden ? 'block' : 'none';
        menuLinks.classList.toggle('open');
      });
      // Fermer le menu au clic en dehors
      document.addEventListener('click', (e) => {
        if (!menuBtn.contains(e.target) && !menuLinks.contains(e.target)) {
          menuLinks.classList.remove('open');
          menuLinks.style.display = 'none';
        }
      });
    }

    // Charger l'état sauvegardé si intervention en cours
    if (interventionId) {
      this.loadInterventionIntoForm(interventionId);
    } else {
      // Vérifier s'il y a un état temporaire
      const tempState = Storage.get('temp_intervention');
      if (tempState) {
        this.loadFormState(tempState);
      }
    }

    // Mettre à jour les aperçus photos et signature
    this.updatePhotoPreview();
    this.updateSignaturePreview();
  },

  /**
   * Initialise la table des pièces dynamique
   */
  initPiecesTable() {
    const addBtn = this._fieldId('btn-add-piece');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.addPieceRow());
    }

    // Initialiser les listeners sur les lignes existantes
    document.querySelectorAll('#pieces-body tr, .piece-row').forEach(row => {
      this.setupPieceRowListeners(row);
    });

    // Recalculer les totaux (pour les lignes pré-remplies en mode édition)
    this.recalculateTotals();
  },

  /**
   * Ajoute une nouvelle ligne de pièce
   */
  addPieceRow() {
    const tbody = this._fieldId('pieces-tbody');
    if (!tbody) return;

    const idx = tbody.querySelectorAll('tr').length;
    const row = document.createElement('tr');
    row.setAttribute('data-piece-index', idx);
    row.innerHTML = `
      <td style="padding:8px;"><input type="text" class="piece-designation" placeholder="Désignation" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:4px;" /></td>
      <td style="padding:8px;"><input type="number" class="piece-qte" value="1" min="0" step="1" style="width:70px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:center;" /></td>
      <td style="padding:8px;"><input type="number" class="piece-prix" value="0" min="0" step="0.01" style="width:90px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:right;" /></td>
      <td style="padding:8px;text-align:right;font-weight:600;" class="piece-montant">0,00 €</td>
      <td style="padding:8px;text-align:center;"><button type="button" class="btn-delete-piece" style="background:none;border:none;cursor:pointer;color:#e74c3c;font-size:18px;" title="Supprimer">&times;</button></td>
    `;

    tbody.appendChild(row);
    this.setupPieceRowListeners(row);
    this.recalculateTotals();

    // Focus sur la désignation
    row.querySelector('.piece-designation').focus();
  },

  /**
   * Configure les listeners sur une ligne de pièce
   * @param {HTMLElement} row - Ligne du tableau
   */
  setupPieceRowListeners(row) {
    const qteInput = row.querySelector('.piece-qte') || row.querySelector('.piece-quantite');
    const prixInput = row.querySelector('.piece-prix');
    const deleteBtn = row.querySelector('.btn-delete-piece');

    if (qteInput) {
      qteInput.addEventListener('input', () => {
        this.updatePieceRowTotal(row);
        this.recalculateTotals();
      });
    }

    if (prixInput) {
      prixInput.addEventListener('input', () => {
        this.updatePieceRowTotal(row);
        this.recalculateTotals();
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => {
        row.remove();
        this.recalculateTotals();
      });
    }
  },

  /**
   * Met à jour le montant d'une ligne de pièce
   * @param {HTMLElement} row - Ligne du tableau
   */
  updatePieceRowTotal(row) {
    const qteEl = row.querySelector('.piece-qte') || row.querySelector('.piece-quantite');
    const prixEl = row.querySelector('.piece-prix');
    const qte = parseFloat(qteEl?.value) || 0;
    const prix = parseFloat(prixEl?.value) || 0;
    const montant = qte * prix;
    const montantEl = row.querySelector('.piece-montant');
    if (montantEl) montantEl.textContent = Utils.formatCurrency(montant);
  },

  /**
   * Configure les calculs en temps réel
   */
  setupRealTimeCalculations() {
    const heuresInput = this._fieldId('heures-mo');
    const tauxInput = this._fieldId('taux-horaire');

    if (heuresInput) {
      heuresInput.addEventListener('input', () => this.recalculateTotals());
    }
    if (tauxInput) {
      tauxInput.addEventListener('input', () => this.recalculateTotals());
    }
  },

  /**
   * Recalcule tous les totaux du formulaire
   */
  recalculateTotals() {
    // Total pièces
    let totalPieces = 0;
    const pieceRows = document.querySelectorAll('#pieces-body tr, .piece-row');
    pieceRows.forEach(row => {
      const qteEl = row.querySelector('.piece-qte') || row.querySelector('.piece-quantite');
      const prixEl = row.querySelector('.piece-prix');
      const qte = parseFloat(qteEl?.value) || 0;
      const prix = parseFloat(prixEl?.value) || 0;
      const montant = qte * prix;
      totalPieces += montant;
      const montantCell = row.querySelector('.piece-montant');
      if (montantCell) montantCell.textContent = Utils.formatCurrency(montant);
    });

    // Main d'oeuvre
    const heures = parseFloat(this._fieldId('heures-mo')?.value) || 0;
    const taux = parseFloat(this._fieldId('taux-horaire')?.value) || INERCIYA_CONFIG.tauxHoraire;
    const totalMO = heures * taux;

    // Totaux
    const totalHT = totalPieces + totalMO;
    const tva = totalHT * INERCIYA_CONFIG.tauxTVA;
    const totalTTC = totalHT + tva;

    // Mettre à jour l'affichage — essaye les deux conventions d'IDs
    const el = (id) => this._fieldId(id) || document.getElementById(id);
    if (el('total-pieces')) el('total-pieces').textContent = Utils.formatCurrency(totalPieces);
    if (el('total-mo')) el('total-mo').textContent = Utils.formatCurrency(totalMO);
    const elHT = document.getElementById('total-ht');
    if (elHT) elHT.textContent = Utils.formatCurrency(totalHT);
    const elTVA = document.getElementById('total-tva');
    if (elTVA) elTVA.textContent = Utils.formatCurrency(tva);
    const elTTC = document.getElementById('total-ttc');
    if (elTTC) elTTC.textContent = Utils.formatCurrency(totalTTC);
  },

  /**
   * Récupère ou crée l'ID de l'intervention en cours
   * @returns {string} ID de l'intervention
   */
  getCurrentInterventionId() {
    if (this.currentInterventionId) return this.currentInterventionId;

    // Sauvegarder d'abord en brouillon pour avoir un ID
    const id = this.saveDraft(true);
    this.currentInterventionId = id;
    return id;
  },

  /**
   * Collecte les données du formulaire
   * @returns {Object} Données de l'intervention
   */
  collectFormData() {
    const val = (name) => (this._fieldId(name)?.value?.trim()) || '';

    const pieces = [];
    document.querySelectorAll('#pieces-body tr, .piece-row').forEach(row => {
      const designation = row.querySelector('.piece-designation')?.value?.trim();
      const qteInput = row.querySelector('.piece-qte') || row.querySelector('.piece-quantite');
      const prixInput = row.querySelector('.piece-prix');
      const quantite = parseFloat(qteInput?.value) || 0;
      const prixUnitaireHT = parseFloat(prixInput?.value) || 0;
      if (designation) {
        pieces.push({
          id: row.getAttribute('data-piece-id') || Utils.generateUUID(),
          designation,
          quantite,
          prixUnitaireHT,
          montantHT: quantite * prixUnitaireHT
        });
      }
    });

    return {
      numero: val('numero-intervention'),
      dateIntervention: val('date-intervention'),
      technicienNom: val('technicien-nom'),
      client: {
        nom: val('client-nom'),
        adresse: val('client-adresse'),
        codePostal: val('client-cp'),
        ville: val('client-ville'),
        telephone: val('client-tel'),
        email: val('client-email')
      },
      typeIntervention: val('type-intervention'),
      description: val('constat'),
      constat: val('constat'),
      travauxEffectues: val('travaux-effectues'),
      travauxAPrevoir: val('travaux-prevoir'),
      equipement: {
        type: val('equip-type'),
        marque: val('equip-marque'),
        modele: val('equip-modele'),
        numeroSerie: val('equip-serie')
      },
      pieces,
      heuresMainOeuvre: parseFloat(val('heures-mo')) || 0,
      tauxHoraire: parseFloat(val('taux-horaire')) || INERCIYA_CONFIG.tauxHoraire
    };
  },

  /**
   * Sauvegarde le brouillon de l'intervention
   * @param {boolean} [silent=false] - Si vrai, pas de toast
   * @returns {string} ID de l'intervention sauvegardée
   */
  saveDraft(silent = false) {
    const data = this.collectFormData();

    // Sauvegarder le nom du technicien
    if (data.technicienNom) {
      Storage.set('technicien_nom', data.technicienNom);
    }

    let id;
    if (this.currentInterventionId) {
      // Mise à jour
      Intervention.update(this.currentInterventionId, data);
      id = this.currentInterventionId;
    } else {
      // Création
      const intervention = Intervention.create(data);
      id = intervention.id;
      this.currentInterventionId = id;
    }

    // Nettoyer l'état temporaire
    Storage.set('temp_intervention', null);

    if (!silent) {
      Utils.showToast('Brouillon sauvegardé avec succès', 'success');
    }

    return id;
  },

  /**
   * Valide et envoie le rapport d'intervention
   */
  async sendReport() {
    const form = document.getElementById('intervention-form');
    if (!form) return;

    // Validation du formulaire
    Validators.clearErrors(form);
    const { valid, errors } = Validators.validateForm(form);

    if (!valid) {
      Validators.showErrors(errors);
      Utils.scrollToElement('.form-group.has-error');
      Utils.showToast('Veuillez corriger les erreurs du formulaire', 'error');
      return;
    }

    // Vérifier la signature
    const id = this.getCurrentInterventionId();
    const intervention = Intervention.getById(id);
    if (!intervention?.signatureClient) {
      Utils.showToast('La signature du client est requise avant l\'envoi', 'warning');
      return;
    }

    // Confirmation
    const confirmed = await Utils.confirmAction(
      'Voulez-vous envoyer ce rapport d\'intervention ? Il sera transmis par email à contact@inerciya.com.'
    );
    if (!confirmed) return;

    // Sauvegarder d'abord
    this.saveDraft(true);

    // Envoyer par email
    try {
      await Email.sendIntervention(id);
      Utils.showToast('Rapport envoyé avec succès !', 'success', 5000);
      // Rediriger vers l'historique
      setTimeout(() => this.navigateTo('#/technicien/historique'), 1500);
    } catch (error) {
      console.error('Erreur envoi:', error);
      // Le rapport est déjà sauvegardé en brouillon
    }
  },

  /**
   * Sauvegarde l'état du formulaire temporairement
   */
  saveCurrentFormState() {
    const data = this.collectFormData();
    if (this.currentInterventionId) {
      Intervention.update(this.currentInterventionId, data);
    } else {
      Storage.set('temp_intervention', data);
    }
  },

  /**
   * Charge une intervention dans le formulaire
   * @param {string} interventionId - ID de l'intervention
   */
  loadInterventionIntoForm(interventionId) {
    const intervention = Intervention.getById(interventionId);
    if (!intervention) return;
    this.loadFormState(intervention);
  },

  /**
   * Charge un état dans le formulaire
   * @param {Object} data - Données à charger
   */
  loadFormState(data) {
    const set = (name, value) => {
      const el = this._fieldId(name);
      if (el && value !== undefined && value !== null) el.value = value;
    };

    set('numero-intervention', data.numero);
    set('date-intervention', data.dateIntervention);
    set('technicien-nom', data.technicienNom);
    set('type-intervention', data.typeIntervention);
    set('constat', data.constat || data.description);
    set('travaux-effectues', data.travauxEffectues);
    set('travaux-prevoir', data.travauxAPrevoir);

    if (data.client) {
      set('client-nom', data.client.nom);
      set('client-adresse', data.client.adresse);
      set('client-cp', data.client.codePostal);
      set('client-ville', data.client.ville);
      set('client-tel', data.client.telephone);
      set('client-email', data.client.email);
    }

    if (data.equipement) {
      set('equip-type', data.equipement.type);
      set('equip-marque', data.equipement.marque);
      set('equip-modele', data.equipement.modele);
      set('equip-serie', data.equipement.numeroSerie);
    }

    set('heures-mo', data.heuresMainOeuvre);
    set('taux-horaire', data.tauxHoraire || INERCIYA_CONFIG.tauxHoraire);

    // Charger les pièces
    if (data.pieces && data.pieces.length > 0) {
      const tbody = this._fieldId('pieces-tbody');
      if (tbody) {
        tbody.innerHTML = '';
        data.pieces.forEach(piece => {
          const row = document.createElement('tr');
          row.className = 'piece-row';
          row.setAttribute('data-piece-id', piece.id);
          row.innerHTML = `
            <td><input type="text" class="form-control piece-designation" value="${Utils.sanitizeHTML(piece.designation)}" /></td>
            <td><input type="number" class="form-control piece-quantite" value="${piece.quantite}" min="1" step="1" style="width:70px" /></td>
            <td><input type="number" class="form-control piece-prix" value="${piece.prixUnitaireHT}" min="0" step="0.01" style="width:100px" /></td>
            <td class="piece-montant text-right">${Utils.formatCurrency(piece.montantHT)}</td>
            <td><button type="button" class="btn btn-danger btn-sm btn-delete-piece" title="Supprimer">&times;</button></td>
          `;
          tbody.appendChild(row);
          this.setupPieceRowListeners(row);
        });
      }
    }

    this.recalculateTotals();
  },

  /**
   * Met à jour l'aperçu des photos dans le formulaire
   */
  updatePhotoPreview() {
    const container = document.getElementById('photos-preview');
    if (!container) return;

    const id = this.currentInterventionId;
    if (!id) {
      container.innerHTML = '<span class="text-muted">Aucune photo</span>';
      return;
    }

    const photos = Photos.getPhotos(id);
    const counter = document.getElementById('photos-counter');
    if (counter) counter.textContent = `${photos.length}/${INERCIYA_CONFIG.maxPhotos} photos`;

    if (photos.length > 0) {
      container.innerHTML = Photos.renderGrid(photos, false);
    } else {
      container.innerHTML = '<span class="text-muted">Aucune photo ajoutée</span>';
    }
  },

  /**
   * Met à jour l'aperçu de la signature dans le formulaire
   */
  updateSignaturePreview() {
    const container = document.getElementById('signature-preview');
    if (!container) return;

    const id = this.currentInterventionId;
    if (!id) return;

    const intervention = Intervention.getById(id);
    if (intervention?.signatureClient) {
      container.innerHTML = `
        <img src="${intervention.signatureClient}" alt="Signature client" class="signature-img" />
        <span class="text-success mt-sm" style="display:block;">&#10003; Signature obtenue</span>
      `;
    } else {
      container.innerHTML = '<span class="text-danger">&#10007; Signature requise</span>';
    }
  },

  /**
   * Initialise la page de photos
   * @param {string} interventionId - ID de l'intervention
   */
  initPhotosPage(interventionId) {
    this.currentInterventionId = interventionId;
    const photos = Photos.getPhotos(interventionId);

    // Rendre la grille
    const grid = document.getElementById('photos-grid');
    if (grid) {
      grid.innerHTML = Photos.renderGrid(photos, true);
    }

    this.updatePhotosCounter(photos.length);

    // Input fichier caché
    const fileInput = document.getElementById('photo-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', async (e) => {
        if (e.target.files && e.target.files[0]) {
          try {
            const base64 = await Photos.capturePhoto(fileInput);
            const compressed = await Photos.compressImage(
              base64,
              INERCIYA_CONFIG.photoMaxWidth,
              INERCIYA_CONFIG.photoQuality
            );
            Photos.addPhoto(interventionId, {
              data: compressed,
              label: 'Général',
              type: 'general'
            });
            // Re-rendre la grille
            const updatedPhotos = Photos.getPhotos(interventionId);
            grid.innerHTML = Photos.renderGrid(updatedPhotos, true);
            this.updatePhotosCounter(updatedPhotos.length);
            this.setupPhotoGridListeners(interventionId);
          } catch (error) {
            Utils.showToast('Erreur lors de l\'ajout de la photo', 'error');
            console.error(error);
          }
          // Reset input
          fileInput.value = '';
        }
      });
    }

    this.setupPhotoGridListeners(interventionId);

    // Bouton valider (templates.js uses btn-photos-valider)
    const validateBtn = document.getElementById('btn-photos-validate') || document.getElementById('btn-photos-valider');
    if (validateBtn) {
      validateBtn.addEventListener('click', () => {
        this.navigateTo(
          interventionId
            ? `#/technicien/edit/${interventionId}`
            : '#/technicien/nouveau'
        );
      });
    }

    // Bouton annuler (templates.js uses btn-photos-annuler)
    const cancelBtn = document.getElementById('btn-photos-cancel') || document.getElementById('btn-photos-annuler');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.navigateTo(
          interventionId
            ? `#/technicien/edit/${interventionId}`
            : '#/technicien/nouveau'
        );
      });
    }
  },

  /**
   * Configure les listeners de la grille photos
   * @param {string} interventionId - ID de l'intervention
   */
  setupPhotoGridListeners(interventionId) {
    // Clic sur les emplacements vides
    document.querySelectorAll('.photo-slot-empty').forEach(slot => {
      slot.addEventListener('click', () => {
        const fileInput = document.getElementById('photo-file-input');
        if (fileInput) fileInput.click();
      });
    });

    // Suppression de photos
    document.querySelectorAll('.photo-delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const photoId = btn.getAttribute('data-photo-id');
        Photos.removePhoto(interventionId, photoId);
        const photos = Photos.getPhotos(interventionId);
        const grid = document.getElementById('photos-grid');
        if (grid) {
          grid.innerHTML = Photos.renderGrid(photos, true);
          this.setupPhotoGridListeners(interventionId);
        }
        this.updatePhotosCounter(photos.length);
      });
    });

    // Changement de label
    document.querySelectorAll('.photo-label-select').forEach(select => {
      select.addEventListener('change', (e) => {
        const photoId = select.getAttribute('data-photo-id');
        const intervention = Intervention.getById(interventionId);
        if (intervention?.photos) {
          const photo = intervention.photos.find(p => p.id === photoId);
          if (photo) {
            photo.label = select.options[select.selectedIndex].text;
            photo.type = select.value;
            Intervention.update(interventionId, { photos: intervention.photos });
          }
        }
      });
    });
  },

  /**
   * Met à jour le compteur de photos
   * @param {number} count - Nombre de photos
   */
  updatePhotosCounter(count) {
    const counter = document.getElementById('photos-count');
    if (counter) {
      counter.textContent = `${count}/${INERCIYA_CONFIG.maxPhotos}`;
    }
  },

  /**
   * Initialise la page de signature
   * @param {string} interventionId - ID de l'intervention
   */
  initSignaturePage(interventionId) {
    this.currentInterventionId = interventionId;

    // Initialiser signature pad
    setTimeout(() => {
      Signature.init('signature-canvas');
    }, 100);

    // Bouton effacer (templates.js uses btn-signature-effacer)
    const clearBtn = document.getElementById('btn-signature-clear') || document.getElementById('btn-signature-effacer');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => Signature.clear());
    }

    // Bouton valider (templates.js uses btn-signature-valider)
    const validateBtn = document.getElementById('btn-signature-validate') || document.getElementById('btn-signature-valider');
    if (validateBtn) {
      validateBtn.addEventListener('click', () => {
        if (Signature.isEmpty()) {
          Utils.showToast('Veuillez signer avant de valider', 'warning');
          return;
        }

        const signatureData = Signature.save();
        Intervention.update(interventionId, {
          signatureClient: signatureData,
          signatureDate: new Date().toISOString()
        });

        Signature.destroy();
        Utils.showToast('Signature enregistrée', 'success');
        this.navigateTo(`#/technicien/edit/${interventionId}`);
      });
    }
  },

  /**
   * Initialise la page d'historique
   */
  initHistoriquePage() {
    const searchInput = document.getElementById('historique-search') || document.getElementById('search-interventions');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce((e) => {
        const query = e.target.value.trim();
        const interventions = query
          ? Intervention.search(query)
          : Intervention.list();
        this.renderHistoriqueList(interventions);
      }, 300));
    }

    // Clic sur les cartes
    document.querySelectorAll('.historique-card, .intervention-card, [data-id]').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-id');
        this.navigateTo(`#/technicien/edit/${id}`);
      });
    });

    // Menu hamburger
    const menuBtn = document.querySelector('.navbar-menu-btn');
    const menuLinks = document.querySelector('.navbar-links');
    if (menuBtn && menuLinks) {
      menuBtn.addEventListener('click', () => menuLinks.classList.toggle('open'));
      document.addEventListener('click', (e) => {
        if (!menuBtn.contains(e.target) && !menuLinks.contains(e.target)) {
          menuLinks.classList.remove('open');
        }
      });
    }
  },

  /**
   * Re-rend la liste de l'historique
   * @param {Array} interventions - Liste des interventions
   */
  /**
   * Vérifie si le formulaire technicien contient des données saisies (autres que les valeurs par défaut)
   * @returns {boolean} true si des données ont été saisies
   */
  _hasFormData() {
    const fields = [
      'field-client-nom', 'field-client-adresse', 'field-client-cp', 'field-client-ville',
      'field-client-telephone', 'field-client-email',
      'field-equip-type', 'field-equip-marque', 'field-equip-modele', 'field-equip-serie',
      'field-constat', 'field-travaux-effectues', 'field-travaux-prevoir'
    ];
    for (const id of fields) {
      const el = document.getElementById(id);
      if (el && el.value && el.value.trim().length > 0) return true;
    }
    /* Verifier s'il y a des pieces avec designation */
    const piecesWithData = document.querySelectorAll('#pieces-body tr .piece-designation');
    for (const inp of piecesWithData) {
      if (inp.value && inp.value.trim().length > 0) return true;
    }
    return false;
  },

  /**
   * Gère le retour depuis le formulaire technicien
   * Demande confirmation si données saisies non sauvegardées
   * @param {string} interventionId - ID intervention en cours
   */
  async _handleRetourTechnicien(interventionId) {
    if (interventionId) {
      /* Mode edition : retour direct vers historique (les modifs non sauvegardees seront perdues mais l'intervention existe) */
      if (this._hasFormData()) {
        const confirmed = await Utils.confirmAction(
          'Si vous quittez maintenant sans sauvegarder, vos modifications seront perdues. Voulez-vous continuer ?'
        );
        if (!confirmed) return;
      }
      this.navigateTo('#/technicien/historique');
    } else {
      /* Nouvelle saisie : confirmer si donnees */
      if (this._hasFormData()) {
        const confirmed = await Utils.confirmAction(
          'Vous avez commencé une saisie. Si vous quittez sans sauvegarder, vos données seront perdues. Voulez-vous continuer ?'
        );
        if (!confirmed) return;
      }
      /* Nettoyer l'etat temporaire */
      Storage.set('temp_intervention', null);
      this.navigateTo('#/technicien/historique');
    }
  },

  /**
   * Gère l'abandon de la saisie technicien (toujours avec confirmation)
   * @param {string} interventionId - ID intervention en cours
   */
  async _handleAbandonner(interventionId) {
    const confirmed = await Utils.confirmAction(
      interventionId
        ? 'Abandonner les modifications ? Les changements non sauvegardés seront perdus.'
        : 'Abandonner cette nouvelle saisie ? Toutes les données saisies seront perdues.'
    );
    if (!confirmed) return;
    /* Nettoyer l'etat temporaire */
    Storage.set('temp_intervention', null);
    /* Reinitialiser le contexte */
    this.currentInterventionId = null;
    Utils.showToast('Saisie abandonnée', 'info');
    this.navigateTo('#/technicien/historique');
  },

  /**
   * Initialise le formulaire d'édition secrétaire
   * @param {string} interventionId - ID de l'intervention
   */
  initSecretaireEditForm(interventionId) {
    this.currentInterventionId = interventionId;

    // Deferred datetime-local value set
    const iv = Storage.getById('interventions', interventionId);
    if (iv && iv.date) {
      const dateInput = document.getElementById('field-date');
      if (dateInput) {
        const d = new Date(iv.date);
        if (!isNaN(d.getTime())) {
          const pad = n => n < 10 ? '0' + n : '' + n;
          const val = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
          setTimeout(() => { dateInput.value = val; }, 0);
        }
      }
    }

    // Pieces table
    this.initPiecesTable();
    this.setupRealTimeCalculations();

    // Save button
    const saveBtn = document.getElementById('btn-sec-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this._saveSecretaireEdit(interventionId);
      });
    }

    // PDF rapport button
    const pdfBtn = document.getElementById('btn-sec-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        this._saveSecretaireEdit(interventionId, true);
        PDF.generateBonIntervention(interventionId);
      });
    }

    // Navigate to devis
    const devisBtn = document.getElementById('btn-sec-devis');
    if (devisBtn) {
      devisBtn.addEventListener('click', () => {
        this._saveSecretaireEdit(interventionId, true);
        this.navigateTo('#/secretaire/devis/' + interventionId);
      });
    }

    // Navigate to facture
    const factureBtn = document.getElementById('btn-sec-facture');
    if (factureBtn) {
      factureBtn.addEventListener('click', () => {
        this._saveSecretaireEdit(interventionId, true);
        this.navigateTo('#/secretaire/facture/' + interventionId);
      });
    }
  },

  /**
   * Sauvegarde les modifications de la secrétaire sur une intervention
   * @param {string} id - ID de l'intervention
   * @param {boolean} [silent=false] - Si vrai, pas de toast
   */
  _saveSecretaireEdit(id, silent) {
    const val = (elId) => {
      const el = document.getElementById(elId);
      return el ? el.value.trim() : '';
    };

    const pieces = [];
    document.querySelectorAll('#pieces-body tr').forEach(row => {
      const designation = row.querySelector('.piece-designation')?.value?.trim();
      const qteInput = row.querySelector('.piece-qte');
      const prixInput = row.querySelector('.piece-prix');
      const quantite = parseFloat(qteInput?.value) || 0;
      const prixUnitaireHT = parseFloat(prixInput?.value) || 0;
      if (designation) {
        pieces.push({ designation, quantite, prixUnitaireHT, montantHT: quantite * prixUnitaireHT });
      }
    });

    const updates = {
      date: val('field-date'),
      type: val('field-type'),
      typeIntervention: val('field-type'),
      technicienNom: val('field-technicien'),
      client: {
        nom: val('field-client-nom'),
        adresse: val('field-client-adresse'),
        codePostal: val('field-client-cp'),
        ville: val('field-client-ville'),
        telephone: val('field-client-telephone'),
        email: val('field-client-email')
      },
      equipement: {
        type: val('field-equip-type'),
        marque: val('field-equip-marque'),
        modele: val('field-equip-modele'),
        numeroSerie: val('field-equip-serie')
      },
      constat: val('field-constat'),
      travauxEffectues: val('field-travaux-effectues'),
      travauxPrevoir: val('field-travaux-prevoir'),
      pieces: pieces,
      heuresMainOeuvre: parseFloat(val('field-heures-mo')) || 0,
      tauxHoraire: parseFloat(val('field-taux-horaire')) || INERCIYA_CONFIG.tauxHoraire
    };

    // Recalculate totals
    const totals = Intervention.calculateTotals(updates);
    Object.assign(updates, totals);

    Storage.update('interventions', id, updates);
    if (!silent) {
      Utils.showToast('Modifications sauvegardées', 'success');
    }
  },

  /**
   * Initialise le formulaire de devis
   * @param {string} idParam - ID de l'intervention source OU ID du devis existant
   */
  initDevisForm(idParam) {
    /* Determiner si idParam est un ID intervention ou devis existant */
    const existingDevis = Storage.getById('devis', idParam);
    const interventionId = existingDevis ? existingDevis.interventionId : idParam;
    this.currentInterventionId = interventionId;
    this.initPiecesTable();
    this.setupRealTimeCalculations();

    // Save button
    const saveBtn = document.getElementById('btn-devis-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this._saveDevis(interventionId);
      });
    }

    // Generate PDF devis (sauvegarde d'abord)
    const pdfBtn = document.getElementById('btn-devis-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        const devisId = this._saveDevis(interventionId, true);
        PDF.generateDevis(devisId, true);
      });
    }

    // Email devis
    const emailBtn = document.getElementById('btn-devis-email');
    if (emailBtn) {
      emailBtn.addEventListener('click', () => {
        const devisId = this._saveDevis(interventionId, true);
        const recipient = document.getElementById('field-client-email')?.value
          || (Storage.getById('interventions', interventionId)?.client?.email) || '';
        Dashboard._showEmailModal(interventionId, 'devis', recipient);
      });
    }
  },

  /**
   * Sauvegarde un devis dans le storage
   * @param {string} interventionId - ID intervention liee
   * @param {boolean} [silent=false]
   * @returns {string} ID du devis sauvegarde
   */
  _saveDevis(interventionId, silent) {
    const val = (id) => document.getElementById(id)?.value?.trim() || '';

    const pieces = [];
    document.querySelectorAll('#pieces-body tr').forEach(row => {
      const designation = row.querySelector('.piece-designation')?.value?.trim();
      const quantite = parseFloat(row.querySelector('.piece-qte')?.value) || 0;
      const prixUnitaireHT = parseFloat(row.querySelector('.piece-prix')?.value) || 0;
      if (designation) {
        pieces.push({ designation, quantite, prixUnitaireHT, montantHT: quantite * prixUnitaireHT });
      }
    });

    const heuresMainOeuvre = parseFloat(val('field-heures-mo')) || 0;
    const tauxHoraire = parseFloat(val('field-taux-horaire')) || INERCIYA_CONFIG.tauxHoraire;
    const totals = Intervention.calculateTotals({ pieces, heuresMainOeuvre, tauxHoraire });

    const existingId = val('field-devis-id');
    const data = {
      numero: val('field-devis-numero'),
      date: val('field-devis-date'),
      dateValidite: val('field-devis-validite'),
      interventionId: interventionId,
      interventionNumero: val('field-devis-ref'),
      client: {
        nom: val('field-client-nom'),
        adresse: val('field-client-adresse'),
        codePostal: val('field-client-cp'),
        ville: val('field-client-ville'),
        email: val('field-client-email'),
        telephone: val('field-client-telephone')
      },
      description: val('field-devis-description'),
      pieces: pieces,
      heuresMainOeuvre: heuresMainOeuvre,
      tauxHoraire: tauxHoraire,
      conditions: val('field-devis-conditions'),
      statut: 'envoye',
      ...totals
    };

    let id;
    if (existingId) {
      Storage.update('devis', existingId, data);
      id = existingId;
    } else {
      const created = Storage.add('devis', data);
      id = created.id;
      const idInput = document.getElementById('field-devis-id');
      if (idInput) idInput.value = id;
    }

    if (!silent) Utils.showToast('Devis sauvegardé avec succès', 'success');
    return id;
  },

  /**
   * Initialise le formulaire de facture
   * @param {string} idParam - ID intervention OU ID facture existante
   */
  initFactureForm(idParam) {
    const existingFacture = Storage.getById('factures', idParam);
    const interventionId = existingFacture ? existingFacture.interventionId : idParam;
    this.currentInterventionId = interventionId;
    this.initPiecesTable();
    this.setupRealTimeCalculations();

    // Save button
    const saveBtn = document.getElementById('btn-facture-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this._saveFacture(interventionId);
      });
    }

    // Generate PDF facture (sauvegarde d'abord)
    const pdfBtn = document.getElementById('btn-facture-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        const factureId = this._saveFacture(interventionId, true);
        PDF.generateFacture(factureId, true);
      });
    }

    // Email facture
    const emailBtn = document.getElementById('btn-facture-email');
    if (emailBtn) {
      emailBtn.addEventListener('click', () => {
        const factureId = this._saveFacture(interventionId, true);
        const recipient = document.getElementById('field-client-email')?.value
          || (Storage.getById('interventions', interventionId)?.client?.email) || '';
        Dashboard._showEmailModal(interventionId, 'facture', recipient);
      });
    }
  },

  /**
   * Sauvegarde une facture dans le storage
   * @param {string} interventionId - ID intervention liee
   * @param {boolean} [silent=false]
   * @returns {string} ID de la facture sauvegardee
   */
  _saveFacture(interventionId, silent) {
    const val = (id) => document.getElementById(id)?.value?.trim() || '';

    const pieces = [];
    document.querySelectorAll('#pieces-body tr').forEach(row => {
      const designation = row.querySelector('.piece-designation')?.value?.trim();
      const quantite = parseFloat(row.querySelector('.piece-qte')?.value) || 0;
      const prixUnitaireHT = parseFloat(row.querySelector('.piece-prix')?.value) || 0;
      if (designation) {
        pieces.push({ designation, quantite, prixUnitaireHT, montantHT: quantite * prixUnitaireHT });
      }
    });

    const heuresMainOeuvre = parseFloat(val('field-heures-mo')) || 0;
    const tauxHoraire = parseFloat(val('field-taux-horaire')) || INERCIYA_CONFIG.tauxHoraire;
    const totals = Intervention.calculateTotals({ pieces, heuresMainOeuvre, tauxHoraire });

    const existingId = val('field-facture-id');
    const data = {
      numero: val('field-facture-numero'),
      date: val('field-facture-date'),
      interventionId: interventionId,
      interventionNumero: val('field-facture-ref'),
      client: {
        nom: val('field-client-nom'),
        adresse: val('field-client-adresse'),
        codePostal: val('field-client-cp'),
        ville: val('field-client-ville'),
        email: val('field-client-email'),
        telephone: val('field-client-telephone')
      },
      pieces: pieces,
      heuresMainOeuvre: heuresMainOeuvre,
      tauxHoraire: tauxHoraire,
      conditions: val('field-facture-conditions'),
      statut: 'emise',
      ...totals
    };

    let id;
    if (existingId) {
      Storage.update('factures', existingId, data);
      id = existingId;
    } else {
      const created = Storage.add('factures', data);
      id = created.id;
      const idInput = document.getElementById('field-facture-id');
      if (idInput) idInput.value = id;

      /* Marquer l'intervention comme facturée */
      if (interventionId) {
        Storage.update('interventions', interventionId, { statut: 'facture' });
      }
    }

    if (!silent) Utils.showToast('Facture sauvegardée avec succès', 'success');
    return id;
  },

  /**
   * Initialise la page de liste des devis
   */
  initDevisListPage() {
    const devis = Storage.getAll('devis') || [];
    this._renderDevisList(devis);

    /* Recherche */
    const searchInput = document.getElementById('devis-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce((e) => {
        const q = e.target.value.toLowerCase().trim();
        const filtered = q
          ? devis.filter(d =>
              (d.numero || '').toLowerCase().includes(q)
              || (d.client?.nom || '').toLowerCase().includes(q)
              || (d.interventionNumero || '').toLowerCase().includes(q))
          : devis;
        this._renderDevisList(filtered);
      }, 250));
    }
  },

  _renderDevisList(items) {
    const container = document.getElementById('devis-list-body');
    if (!container) return;
    if (items.length === 0) {
      container.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:30px;color:#999;">Aucun devis</td></tr>';
      return;
    }
    container.innerHTML = items.map(d => `
      <tr style="border-bottom:1px solid #eee;cursor:pointer;" data-devis-id="${Utils.sanitizeHTML(d.id)}">
        <td style="padding:12px;font-weight:600;">${Utils.sanitizeHTML(d.numero || '')}</td>
        <td style="padding:12px;">${Utils.formatDate(d.date)}</td>
        <td style="padding:12px;">${Utils.sanitizeHTML(d.client?.nom || '')}</td>
        <td style="padding:12px;color:#777;">${Utils.sanitizeHTML(d.interventionNumero || '')}</td>
        <td style="padding:12px;text-align:right;font-weight:600;color:#2E7D32;">${Utils.formatCurrency(d.totalTTC || 0)}</td>
        <td style="padding:12px;text-align:center;">
          <button type="button" data-action="view-devis" data-id="${d.id}" title="Modifier" style="background:none;border:none;cursor:pointer;font-size:18px;margin-right:8px;">✎</button>
          <button type="button" data-action="pdf-devis" data-id="${d.id}" title="PDF" style="background:none;border:none;cursor:pointer;font-size:14px;font-weight:600;color:#2E7D32;margin-right:8px;">PDF</button>
          <button type="button" data-action="del-devis" data-id="${d.id}" title="Supprimer" style="background:none;border:none;cursor:pointer;color:#e53935;font-size:18px;">✕</button>
        </td>
      </tr>
    `).join('');

    container.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        if (action === 'view-devis') {
          this.navigateTo('#/secretaire/devis/' + id);
        } else if (action === 'pdf-devis') {
          PDF.generateDevis(id, true);
        } else if (action === 'del-devis') {
          const ok = await Utils.confirmAction('Supprimer ce devis ?');
          if (ok) {
            Storage.remove('devis', id);
            Utils.showToast('Devis supprimé', 'success');
            this._renderDevisList(Storage.getAll('devis') || []);
          }
        }
      });
    });

    container.querySelectorAll('tr[data-devis-id]').forEach(tr => {
      tr.addEventListener('click', () => {
        const id = tr.getAttribute('data-devis-id');
        this.navigateTo('#/secretaire/devis/' + id);
      });
    });
  },

  /**
   * Initialise la page de liste des factures
   */
  initFacturesListPage() {
    const factures = Storage.getAll('factures') || [];
    this._renderFacturesList(factures);

    const searchInput = document.getElementById('factures-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce((e) => {
        const q = e.target.value.toLowerCase().trim();
        const filtered = q
          ? factures.filter(f =>
              (f.numero || '').toLowerCase().includes(q)
              || (f.client?.nom || '').toLowerCase().includes(q)
              || (f.interventionNumero || '').toLowerCase().includes(q))
          : factures;
        this._renderFacturesList(filtered);
      }, 250));
    }
  },

  _renderFacturesList(items) {
    const container = document.getElementById('factures-list-body');
    if (!container) return;
    if (items.length === 0) {
      container.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:30px;color:#999;">Aucune facture</td></tr>';
      return;
    }
    container.innerHTML = items.map(f => `
      <tr style="border-bottom:1px solid #eee;cursor:pointer;" data-facture-id="${Utils.sanitizeHTML(f.id)}">
        <td style="padding:12px;font-weight:600;">${Utils.sanitizeHTML(f.numero || '')}</td>
        <td style="padding:12px;">${Utils.formatDate(f.date)}</td>
        <td style="padding:12px;">${Utils.sanitizeHTML(f.client?.nom || '')}</td>
        <td style="padding:12px;color:#777;">${Utils.sanitizeHTML(f.interventionNumero || '')}</td>
        <td style="padding:12px;text-align:right;font-weight:600;color:#e65100;">${Utils.formatCurrency(f.totalTTC || 0)}</td>
        <td style="padding:12px;text-align:center;">
          <button type="button" data-action="view-fac" data-id="${f.id}" title="Modifier" style="background:none;border:none;cursor:pointer;font-size:18px;margin-right:8px;">✎</button>
          <button type="button" data-action="pdf-fac" data-id="${f.id}" title="PDF" style="background:none;border:none;cursor:pointer;font-size:14px;font-weight:600;color:#e65100;margin-right:8px;">PDF</button>
          <button type="button" data-action="del-fac" data-id="${f.id}" title="Supprimer" style="background:none;border:none;cursor:pointer;color:#e53935;font-size:18px;">✕</button>
        </td>
      </tr>
    `).join('');

    container.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        if (action === 'view-fac') {
          this.navigateTo('#/secretaire/facture/' + id);
        } else if (action === 'pdf-fac') {
          PDF.generateFacture(id, true);
        } else if (action === 'del-fac') {
          const ok = await Utils.confirmAction('Supprimer cette facture ?');
          if (ok) {
            Storage.remove('factures', id);
            Utils.showToast('Facture supprimée', 'success');
            this._renderFacturesList(Storage.getAll('factures') || []);
          }
        }
      });
    });

    container.querySelectorAll('tr[data-facture-id]').forEach(tr => {
      tr.addEventListener('click', () => {
        const id = tr.getAttribute('data-facture-id');
        this.navigateTo('#/secretaire/facture/' + id);
      });
    });
  },

  renderHistoriqueList(interventions) {
    const container = document.getElementById('historique-list') || document.getElementById('interventions-list');
    if (!container) return;

    if (interventions.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p class="text-muted">Aucune intervention trouvée</p>
        </div>
      `;
      return;
    }

    const typeLabel = (val) => {
      const t = INERCIYA_CONFIG.typesIntervention.find(t => t.value === val);
      return t ? t.label : val;
    };

    const statusBadge = (statut) => {
      const colors = {
        brouillon: 'badge-gray',
        envoye: 'badge-blue',
        approuve: 'badge-green',
        facture: 'badge-orange'
      };
      const labels = {
        brouillon: 'Brouillon',
        envoye: 'Envoyé',
        approuve: 'Approuvé',
        facture: 'Facturé'
      };
      return `<span class="badge ${colors[statut] || 'badge-gray'}">${labels[statut] || statut}</span>`;
    };

    container.innerHTML = interventions.map(i => `
      <div class="historique-card card" data-id="${i.id}" style="cursor:pointer;">
        <div class="d-flex justify-between align-center flex-wrap gap-sm">
          <div>
            <strong>${Utils.sanitizeHTML(i.numero)}</strong>
            <span class="text-muted" style="margin-left: var(--space-sm);">${Utils.formatDate(i.dateIntervention)}</span>
          </div>
          ${statusBadge(i.statut)}
        </div>
        <div class="mt-sm">
          <span>${Utils.sanitizeHTML(i.client?.nom || 'Client inconnu')}</span>
          <span class="text-muted"> — ${typeLabel(i.typeIntervention)}</span>
        </div>
        <div class="mt-sm text-right">
          <strong>${Utils.formatCurrency(i.montantTTC || 0)}</strong>
        </div>
      </div>
    `).join('');

    // Re-attacher les listeners
    container.querySelectorAll('.historique-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-id');
        this.navigateTo(`#/technicien/edit/${id}`);
      });
    });
  }
};

/* ============================================
   Démarrage de l'application
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
