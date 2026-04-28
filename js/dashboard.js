/**
 * @file dashboard.js
 * @description Module du tableau de bord pour l'application INERCIYA.
 * Affiche les indicateurs cles (KPI), le tableau des interventions avec
 * filtrage, tri, pagination et les actions rapides (consulter, editer,
 * supprimer, changer de statut, generer des documents).
 * @requires INERCIYA_CONFIG
 * @requires Utils
 * @requires Storage
 * @requires Intervention
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Module global du tableau de bord.
 * @global
 * @namespace Dashboard
 */
const Dashboard = (function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  Etat interne                                                      */
  /* ------------------------------------------------------------------ */

  /** @type {Array<Object>} Interventions actuellement affichees */
  var _currentData = [];

  /** @type {number} Page courante */
  var _currentPage = 1;

  /** @type {number} Nombre d'elements par page */
  var _perPage = 10;

  /** @type {string} Colonne de tri active */
  var _sortColumn = 'dateCreation';

  /** @type {'asc'|'desc'} Ordre de tri */
  var _sortOrder = 'desc';

  /** @type {Object} Filtres actifs */
  var _filters = {};

  /* ------------------------------------------------------------------ */
  /*  Labels et badges                                                  */
  /* ------------------------------------------------------------------ */

  /**
   * Correspondance entre les codes statut et leurs libelles/classes CSS.
   * @type {Object<string, {label: string, cssClass: string}>}
   * @private
   */
  var STATUS_MAP = {
    brouillon:  { label: 'Brouillon',  cssClass: 'badge--brouillon' },
    en_attente: { label: 'En attente', cssClass: 'badge--en-attente' },
    valide:     { label: 'Valid\u00e9',     cssClass: 'badge--valide' },
    envoye:     { label: 'Envoy\u00e9',     cssClass: 'badge--envoye' },
    facture:    { label: 'Factur\u00e9',    cssClass: 'badge--facture' },
    annule:     { label: 'Annul\u00e9',     cssClass: 'badge--annule' }
  };

  /* ------------------------------------------------------------------ */
  /*  Methodes publiques                                                */
  /* ------------------------------------------------------------------ */

  /**
   * Initialise le tableau de bord : charge les donnees, affiche les KPI
   * et le tableau des interventions, met en place les ecouteurs d'evenements.
   */
  function init() {
    var stats = Intervention.getStats('all');
    _currentData = Intervention.list({});
    _currentPage = 1;

    /* Rendu des KPI */
    var kpiContainer = document.getElementById('kpi-container');
    if (kpiContainer) {
      kpiContainer.innerHTML = renderKPIs(stats);
    }

    /* Rendu du tableau */
    var tableContainer = document.getElementById('table-container');
    if (tableContainer) {
      tableContainer.innerHTML = renderTable(_currentData, _currentPage, _perPage);
    }

    setupEventListeners();
  }

  /**
   * Genere le HTML des 4 cartes KPI du tableau de bord.
   *
   * @param {Object} stats — Statistiques fournies par {@link Intervention.getStats}.
   * @param {number} stats.total — Nombre total d'interventions.
   * @param {number} stats.enAttente — Nombre d'interventions en attente.
   * @param {number} stats.traites — Nombre d'interventions traitees.
   * @param {number} stats.chiffreAffaires — Chiffre d'affaires TTC.
   * @returns {string} Chaine HTML des cartes KPI.
   */
  function renderKPIs(stats) {
    stats = stats || { total: 0, enAttente: 0, traites: 0, chiffreAffaires: 0 };

    var ca = _formatMoney(stats.chiffreAffaires);

    var html = '';
    html += '<div class="kpi-grid">';

    html += '  <div class="kpi-card kpi-card--total">';
    html += '    <div class="kpi-card__icon"><i class="fas fa-clipboard-list"></i></div>';
    html += '    <div class="kpi-card__content">';
    html += '      <span class="kpi-card__value">' + stats.total + '</span>';
    html += '      <span class="kpi-card__label">Total interventions</span>';
    html += '    </div>';
    html += '  </div>';

    html += '  <div class="kpi-card kpi-card--attente">';
    html += '    <div class="kpi-card__icon"><i class="fas fa-hourglass-half"></i></div>';
    html += '    <div class="kpi-card__content">';
    html += '      <span class="kpi-card__value">' + stats.enAttente + '</span>';
    html += '      <span class="kpi-card__label">En attente</span>';
    html += '    </div>';
    html += '  </div>';

    html += '  <div class="kpi-card kpi-card--traites">';
    html += '    <div class="kpi-card__icon"><i class="fas fa-check-circle"></i></div>';
    html += '    <div class="kpi-card__content">';
    html += '      <span class="kpi-card__value">' + stats.traites + '</span>';
    html += '      <span class="kpi-card__label">Trait\u00e9es</span>';
    html += '    </div>';
    html += '  </div>';

    html += '  <div class="kpi-card kpi-card--ca">';
    html += '    <div class="kpi-card__icon"><i class="fas fa-euro-sign"></i></div>';
    html += '    <div class="kpi-card__content">';
    html += '      <span class="kpi-card__value">' + ca + '</span>';
    html += '      <span class="kpi-card__label">Chiffre d\'affaires TTC</span>';
    html += '    </div>';
    html += '  </div>';

    html += '</div>';

    return html;
  }

  /**
   * Genere le HTML du tableau des interventions avec pagination.
   *
   * @param {Array<Object>} interventions — Liste des interventions a afficher.
   * @param {number} [page=1] — Numero de la page courante.
   * @param {number} [perPage=10] — Nombre d'elements par page.
   * @returns {string} Chaine HTML du tableau et de la pagination.
   */
  function renderTable(interventions, page, perPage) {
    page = page || 1;
    perPage = perPage || _perPage;
    interventions = interventions || [];

    var paginationInfo = paginate(interventions, page, perPage);
    var items = paginationInfo.data;

    var html = '';

    /* Tableau */
    html += '<div class="table-responsive">';
    html += '<table class="table table--interventions">';
    html += '  <thead>';
    html += '    <tr>';
    html += '      <th class="table__sortable" data-sort="numero">N\u00b0 ' + _sortIcon('numero') + '</th>';
    html += '      <th class="table__sortable" data-sort="dateCreation">Date ' + _sortIcon('dateCreation') + '</th>';
    html += '      <th class="table__sortable" data-sort="client">Client ' + _sortIcon('client') + '</th>';
    html += '      <th class="table__sortable" data-sort="type">Type ' + _sortIcon('type') + '</th>';
    html += '      <th>Statut</th>';
    html += '      <th class="table__sortable" data-sort="totalTTC">Total TTC ' + _sortIcon('totalTTC') + '</th>';
    html += '      <th>Actions</th>';
    html += '    </tr>';
    html += '  </thead>';
    html += '  <tbody>';

    if (items.length === 0) {
      html += '    <tr><td colspan="7" class="table__empty">Aucune intervention trouv\u00e9e.</td></tr>';
    } else {
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var statusInfo = STATUS_MAP[item.statut] || { label: item.statut || '—', cssClass: '' };
        var clientNom = (item.client && item.client.nom) ? _escapeHtml(item.client.nom) : '—';
        var typeLabel = _getTypeLabel(item.type);

        html += '    <tr data-id="' + item.id + '">';
        html += '      <td class="table__numero">' + _escapeHtml(item.numero || '—') + '</td>';
        html += '      <td>' + _formatDate(item.dateCreation || item.date) + '</td>';
        html += '      <td>' + clientNom + '</td>';
        html += '      <td>' + _escapeHtml(typeLabel) + '</td>';
        html += '      <td><span class="badge ' + statusInfo.cssClass + '">' + statusInfo.label + '</span></td>';
        html += '      <td class="table__amount">' + _formatMoney(item.totalTTC) + '</td>';
        html += '      <td class="table__actions">';
        html += _renderActionButtons(item);
        html += '      </td>';
        html += '    </tr>';
      }
    }

    html += '  </tbody>';
    html += '</table>';
    html += '</div>';

    /* Pagination */
    html += _renderPagination(paginationInfo);

    return html;
  }

  /**
   * Lit les valeurs des filtres depuis les champs du formulaire,
   * applique les filtres via {@link Intervention.list} et re-affiche le tableau.
   */
  function applyFilters() {
    var statusEl = document.getElementById('filter-status');
    var typeEl = document.getElementById('filter-type');
    var periodEl = document.getElementById('filter-period');
    var searchEl = document.getElementById('filter-search');

    _filters = {
      status: statusEl ? statusEl.value : '',
      type: typeEl ? typeEl.value : '',
      period: periodEl ? periodEl.value : 'all',
      query: searchEl ? searchEl.value : ''
    };

    _currentData = Intervention.list(_filters);
    _currentPage = 1;

    _rerenderTable();

    /* Mise a jour des KPI selon la periode */
    var stats = Intervention.getStats(_filters.period || 'all');
    var kpiContainer = document.getElementById('kpi-container');
    if (kpiContainer) {
      kpiContainer.innerHTML = renderKPIs(stats);
    }
  }

  /**
   * Trie les interventions par la colonne indiquee.
   * Si la colonne est deja active, l'ordre est inverse (asc/desc).
   *
   * @param {string} column — Nom de la colonne de tri
   *   ('numero', 'dateCreation', 'client', 'type', 'totalTTC').
   */
  function sortBy(column) {
    if (_sortColumn === column) {
      _sortOrder = (_sortOrder === 'asc') ? 'desc' : 'asc';
    } else {
      _sortColumn = column;
      _sortOrder = 'asc';
    }

    _currentData.sort(function (a, b) {
      var valA, valB;

      switch (column) {
        case 'numero':
          valA = (a.numero || '').toLowerCase();
          valB = (b.numero || '').toLowerCase();
          break;
        case 'dateCreation':
          valA = new Date(a.dateCreation || a.date || 0).getTime();
          valB = new Date(b.dateCreation || b.date || 0).getTime();
          break;
        case 'client':
          valA = (a.client && a.client.nom ? a.client.nom : '').toLowerCase();
          valB = (b.client && b.client.nom ? b.client.nom : '').toLowerCase();
          break;
        case 'type':
          valA = (a.type || '').toLowerCase();
          valB = (b.type || '').toLowerCase();
          break;
        case 'totalTTC':
          valA = parseFloat(a.totalTTC) || 0;
          valB = parseFloat(b.totalTTC) || 0;
          break;
        default:
          valA = '';
          valB = '';
      }

      var comparison = 0;
      if (valA < valB) comparison = -1;
      else if (valA > valB) comparison = 1;

      return _sortOrder === 'asc' ? comparison : -comparison;
    });

    _rerenderTable();
  }

  /**
   * Decoupe un tableau de donnees en pages et retourne les informations de pagination.
   *
   * @param {Array<Object>} data — Donnees a paginer.
   * @param {number} page — Numero de la page souhaitee (commence a 1).
   * @param {number} perPage — Nombre d'elements par page.
   * @returns {{data: Array<Object>, page: number, perPage: number, totalPages: number, totalItems: number, hasNext: boolean, hasPrev: boolean}}
   *   Objet contenant la tranche de donnees et les metadonnees de pagination.
   */
  function paginate(data, page, perPage) {
    data = data || [];
    page = Math.max(1, page || 1);
    perPage = perPage || _perPage;

    var totalItems = data.length;
    var totalPages = Math.max(1, Math.ceil(totalItems / perPage));

    if (page > totalPages) page = totalPages;

    var start = (page - 1) * perPage;
    var end = start + perPage;

    return {
      data: data.slice(start, end),
      page: page,
      perPage: perPage,
      totalPages: totalPages,
      totalItems: totalItems,
      hasNext: page < totalPages,
      hasPrev: page > 1
    };
  }

  /**
   * Ouvre une modale affichant les details d'une intervention,
   * organises en onglets : Informations, Pieces/Calculs, Photos, Signature.
   *
   * @param {string} interventionId — Identifiant de l'intervention.
   */
  function openDetails(interventionId) {
    var intervention = Intervention.getById(interventionId);
    if (!intervention) {
      console.error('[Dashboard] Intervention introuvable : ' + interventionId);
      if (typeof Utils !== 'undefined' && Utils.showToast) {
        Utils.showToast('Intervention introuvable.', 'error');
      }
      return;
    }

    var client = intervention.client || {};
    var statusInfo = STATUS_MAP[intervention.statut] || { label: intervention.statut || '—', cssClass: '' };

    /* Construction du contenu de la modale */
    var html = '';
    html += '<div class="modal-overlay" id="modal-intervention-detail">';
    html += '  <div class="modal" style="background:#fff;border-radius:12px;max-width:700px;width:95%;max-height:90vh;overflow-y:auto;padding:24px;position:relative;">';
    html += '    <div class="modal__header" style="margin-bottom:16px;">';
    html += '      <h2 style="margin:0 0 8px 0;font-size:20px;color:#1a3a5c;">Intervention ' + _escapeHtml(intervention.numero || '') + '</h2>';
    html += '      <span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600;color:#fff;background:' + ({brouillon:'#78909C',envoye:'#1565C0',approuve:'#2E7D32',facture:'#FF6F00'}[intervention.statut] || '#999') + ';">' + statusInfo.label + '</span>';
    html += '      <button type="button" data-action="close-modal" title="Fermer" style="position:absolute;top:12px;right:12px;background:none;border:none;font-size:22px;cursor:pointer;color:#999;">&times;</button>';
    html += '    </div>';

    /* Onglets */
    var tabStyle = 'padding:8px 16px;border:none;background:none;cursor:pointer;font-size:14px;font-weight:500;border-bottom:2px solid transparent;color:#666;';
    var tabActiveStyle = tabStyle + 'color:#1565C0;border-bottom-color:#1565C0;';
    html += '    <div class="modal__tabs" style="display:flex;gap:4px;border-bottom:1px solid #eee;margin-bottom:16px;">';
    html += '      <button type="button" class="modal__tab modal__tab--active" data-tab="informations" style="' + tabActiveStyle + '">Informations</button>';
    html += '      <button type="button" class="modal__tab" data-tab="pieces" style="' + tabStyle + '">Pi\u00e8ces / Calculs</button>';
    html += '      <button type="button" class="modal__tab" data-tab="photos" style="' + tabStyle + '">Photos</button>';
    html += '      <button type="button" class="modal__tab" data-tab="signature" style="' + tabStyle + '">Signature</button>';
    html += '    </div>';

    html += '    <div class="modal__body">';

    /* Onglet Informations */
    html += '      <div class="modal__tab-content modal__tab-content--active" id="tab-informations" style="display:block;">';
    html += '        <div class="detail-grid">';
    html += '          <div class="detail-group">';
    html += '            <h3>Client</h3>';
    html += '            <p><strong>Nom :</strong> ' + _escapeHtml(client.nom || '—') + '</p>';
    html += '            <p><strong>Adresse :</strong> ' + _escapeHtml(client.adresse || '—') + '</p>';
    html += '            <p><strong>Code postal :</strong> ' + _escapeHtml(client.codePostal || '—') + '</p>';
    html += '            <p><strong>Ville :</strong> ' + _escapeHtml(client.ville || '—') + '</p>';
    html += '            <p><strong>T\u00e9l\u00e9phone :</strong> ' + _escapeHtml(client.telephone || '—') + '</p>';
    html += '            <p><strong>E-mail :</strong> ' + _escapeHtml(client.email || '—') + '</p>';
    html += '          </div>';
    html += '          <div class="detail-group">';
    html += '            <h3>Intervention</h3>';
    html += '            <p><strong>Technicien :</strong> ' + _escapeHtml(intervention.technicienNom || '—') + '</p>';
    html += '            <p><strong>Date :</strong> ' + _formatDate(intervention.dateCreation || intervention.date) + '</p>';
    html += '            <p><strong>Type :</strong> ' + _escapeHtml(_getTypeLabel(intervention.type)) + '</p>';
    html += '            <p><strong>Constat :</strong> ' + _escapeHtml(intervention.constat || '—') + '</p>';
    html += '            <p><strong>Travaux effectu\u00e9s :</strong> ' + _escapeHtml(intervention.travauxEffectues || '—') + '</p>';
    html += '          </div>';
    html += '        </div>';
    html += '      </div>';

    /* Onglet Pieces / Calculs */
    html += '      <div class="modal__tab-content" id="tab-pieces" style="display:none;">';
    html += _renderPiecesTab(intervention);
    html += '      </div>';

    /* Onglet Photos */
    html += '      <div class="modal__tab-content" id="tab-photos" style="display:none;">';
    if (typeof Photos !== 'undefined') {
      html += Photos.renderGrid(intervention.photos || [], false);
    } else {
      html += '<p>Module Photos non disponible.</p>';
    }
    html += '      </div>';

    /* Onglet Signature */
    html += '      <div class="modal__tab-content" id="tab-signature" style="display:none;">';
    html += _renderSignatureTab(intervention);
    html += '      </div>';

    html += '    </div>'; /* fin modal__body */

    html += '    <div class="modal__footer">';
    html += '      <button type="button" class="btn btn--secondary" data-action="close-modal">Fermer</button>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>';

    /* Injection dans le DOM */
    var existing = document.getElementById('modal-intervention-detail');
    if (existing) existing.remove();

    var wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    document.body.appendChild(wrapper.firstElementChild);

    /* Afficher la modale avec animation */
    requestAnimationFrame(function () {
      var el = document.getElementById('modal-intervention-detail');
      if (el) el.classList.add('active');
    });

    /* Ecouteurs de la modale */
    _setupModalListeners();
  }

  /**
   * Met a jour le statut d'une intervention et re-affiche le tableau.
   *
   * @param {string} id — Identifiant de l'intervention.
   * @param {string} newStatus — Nouveau statut.
   */
  function changeStatus(id, newStatus) {
    Intervention.markAs(id, newStatus);

    /* Rafraichissement */
    _currentData = Intervention.list(_filters);
    _rerenderTable();

    var stats = Intervention.getStats(_filters.period || 'all');
    var kpiContainer = document.getElementById('kpi-container');
    if (kpiContainer) {
      kpiContainer.innerHTML = renderKPIs(stats);
    }

    if (typeof Utils !== 'undefined' && Utils.showToast) {
      Utils.showToast('Statut mis \u00e0 jour.', 'success');
    }
  }

  /**
   * Met en place les ecouteurs d'evenements du tableau de bord :
   * filtres, tri, boutons d'action et pagination.
   */
  function setupEventListeners() {
    /* Filtres */
    var filterIds = ['filter-status', 'filter-type', 'filter-period'];
    for (var i = 0; i < filterIds.length; i++) {
      var el = document.getElementById(filterIds[i]);
      if (el) {
        el.removeEventListener('change', applyFilters);
        el.addEventListener('change', applyFilters);
      }
    }

    /* Recherche avec delai de frappe */
    var searchEl = document.getElementById('filter-search');
    if (searchEl) {
      var debounceTimer = null;
      searchEl.removeEventListener('input', searchEl._dashboardHandler);
      searchEl._dashboardHandler = function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () {
          applyFilters();
        }, 300);
      };
      searchEl.addEventListener('input', searchEl._dashboardHandler);
    }

    /* Delegation d'evenements sur le conteneur du tableau */
    var tableContainer = document.getElementById('table-container');
    if (tableContainer) {
      tableContainer.removeEventListener('click', _handleTableClick);
      tableContainer.addEventListener('click', _handleTableClick);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Gestionnaires internes                                            */
  /* ------------------------------------------------------------------ */

  /**
   * Gestion des clics dans le tableau (tri, actions, pagination).
   * @param {Event} event
   * @private
   */
  function _handleTableClick(event) {
    var target = event.target.closest('[data-action], [data-sort], [data-page]');
    if (!target) return;

    event.preventDefault();

    /* Tri */
    if (target.dataset.sort) {
      sortBy(target.dataset.sort);
      return;
    }

    /* Pagination */
    if (target.dataset.page) {
      _currentPage = parseInt(target.dataset.page, 10);
      _rerenderTable();
      return;
    }

    /* Actions */
    var action = target.dataset.action;
    var id = target.dataset.id;

    switch (action) {
      case 'view':
        openDetails(id);
        break;
      case 'edit':
        window.location.hash = '#/secretaire/edit/' + id;
        break;
      case 'delete':
        if (Intervention.delete(id)) {
          _currentData = Intervention.list(_filters);
          _rerenderTable();
          var stats = Intervention.getStats(_filters.period || 'all');
          var kpiContainer = document.getElementById('kpi-container');
          if (kpiContainer) kpiContainer.innerHTML = renderKPIs(stats);
        }
        break;
      case 'approve':
        changeStatus(id, 'valide');
        break;
      case 'bon-pdf':
        if (typeof PDF !== 'undefined' && PDF.generateBonIntervention) {
          PDF.generateBonIntervention(id);
        }
        break;
      case 'devis':
        window.location.hash = '#/secretaire/devis/' + id;
        break;
      case 'email':
        _showEmailModal(id);
        break;
      case 'facture':
        window.location.hash = '#/secretaire/facture/' + id;
        break;
      default:
        break;
    }
  }

  /**
   * Re-affiche le tableau avec les donnees et la page courantes.
   * @private
   */
  function _rerenderTable() {
    var tableContainer = document.getElementById('table-container');
    if (tableContainer) {
      tableContainer.innerHTML = renderTable(_currentData, _currentPage, _perPage);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Rendu des sous-sections                                           */
  /* ------------------------------------------------------------------ */

  /**
   * Genere le HTML des boutons d'action pour une ligne du tableau.
   * @param {Object} item — Intervention.
   * @returns {string} HTML des boutons.
   * @private
   */
  function _renderActionButtons(item) {
    var btnStyle = 'display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border:1px solid #ddd;border-radius:4px;background:#fff;cursor:pointer;font-size:14px;margin:1px;';
    var html = '';

    html += '<button type="button" data-action="view" data-id="' + item.id + '" title="Consulter" style="' + btnStyle + 'color:#1565C0;">&#128065;</button>';

    html += '<button type="button" data-action="edit" data-id="' + item.id + '" title="Modifier" style="' + btnStyle + 'color:#FF6F00;">&#9998;</button>';

    html += '<button type="button" data-action="email" data-id="' + item.id + '" title="Envoyer par email" style="' + btnStyle + 'color:#1565C0;">&#9993;</button>';

    html += '<button type="button" data-action="bon-pdf" data-id="' + item.id + '" title="Bon d\'intervention" style="' + btnStyle + 'color:#e85d26;">B</button>';

    html += '<button type="button" data-action="devis" data-id="' + item.id + '" title="Devis" style="' + btnStyle + 'color:#FF6F00;">D</button>';

    html += '<button type="button" data-action="facture" data-id="' + item.id + '" title="Facture" style="' + btnStyle + 'color:#2E7D32;">F</button>';

    if (item.statut === 'brouillon' || item.statut === 'en_attente') {
      html += '<button type="button" data-action="approve" data-id="' + item.id + '" title="Valider" style="' + btnStyle + 'color:#2E7D32;">&#10003;</button>';
    }

    html += '<button type="button" data-action="delete" data-id="' + item.id + '" title="Supprimer" style="' + btnStyle + 'color:#e74c3c;">&#10005;</button>';

    return html;
  }

  /**
   * Genere le HTML de la barre de pagination.
   * @param {Object} info — Objet retourne par {@link paginate}.
   * @returns {string} HTML de la pagination.
   * @private
   */
  function _renderPagination(info) {
    if (info.totalPages <= 1) return '';

    var html = '<nav class="pagination" aria-label="Navigation des pages">';
    html += '  <ul class="pagination__list">';

    /* Precedent */
    html += '    <li class="pagination__item' + (!info.hasPrev ? ' pagination__item--disabled' : '') + '">';
    html += '      <button type="button" class="pagination__link" data-page="' + (info.page - 1) + '"' + (!info.hasPrev ? ' disabled' : '') + '>';
    html += '        <i class="fas fa-chevron-left"></i>';
    html += '      </button>';
    html += '    </li>';

    /* Numeros de page */
    for (var p = 1; p <= info.totalPages; p++) {
      var isActive = (p === info.page);
      html += '    <li class="pagination__item' + (isActive ? ' pagination__item--active' : '') + '">';
      html += '      <button type="button" class="pagination__link" data-page="' + p + '">' + p + '</button>';
      html += '    </li>';
    }

    /* Suivant */
    html += '    <li class="pagination__item' + (!info.hasNext ? ' pagination__item--disabled' : '') + '">';
    html += '      <button type="button" class="pagination__link" data-page="' + (info.page + 1) + '"' + (!info.hasNext ? ' disabled' : '') + '>';
    html += '        <i class="fas fa-chevron-right"></i>';
    html += '      </button>';
    html += '    </li>';

    html += '  </ul>';
    html += '  <span class="pagination__info">' + info.totalItems + ' r\u00e9sultat(s) — Page ' + info.page + '/' + info.totalPages + '</span>';
    html += '</nav>';

    return html;
  }

  /**
   * Genere le HTML de l'onglet Pieces / Calculs de la modale de detail.
   * @param {Object} intervention — Donnees de l'intervention.
   * @returns {string} HTML.
   * @private
   */
  function _renderPiecesTab(intervention) {
    var html = '';
    var pieces = intervention.pieces || [];

    html += '<h3>Pi\u00e8ces utilis\u00e9es</h3>';

    if (pieces.length === 0) {
      html += '<p class="text-muted">Aucune pi\u00e8ce enregistr\u00e9e.</p>';
    } else {
      html += '<table class="table table--pieces">';
      html += '  <thead><tr><th>D\u00e9signation</th><th>Quantit\u00e9</th><th>Prix unitaire</th><th>Total</th></tr></thead>';
      html += '  <tbody>';
      for (var i = 0; i < pieces.length; i++) {
        var p = pieces[i];
        var qty = parseFloat(p.quantite) || 0;
        var prix = parseFloat(p.prixUnitaireHT || p.prixUnitaire) || 0;
        html += '  <tr>';
        html += '    <td>' + _escapeHtml(p.designation || '—') + '</td>';
        html += '    <td>' + qty + '</td>';
        html += '    <td>' + _formatMoney(prix) + '</td>';
        html += '    <td>' + _formatMoney(qty * prix) + '</td>';
        html += '  </tr>';
      }
      html += '  </tbody>';
      html += '</table>';
    }

    /* Recalcul des totaux */
    var totals = Intervention.calculateTotals(intervention);

    html += '<h3>R\u00e9capitulatif</h3>';
    html += '<div class="totals-summary">';
    html += '  <div class="totals-row"><span>Pi\u00e8ces HT :</span><span>' + _formatMoney(totals.montantPiecesHT) + '</span></div>';
    html += '  <div class="totals-row"><span>Main-d\'oeuvre HT :</span><span>' + _formatMoney(totals.montantMainOeuvreHT) + '</span></div>';
    html += '  <div class="totals-row totals-row--ht"><span>Total HT :</span><span>' + _formatMoney(totals.totalHT) + '</span></div>';
    html += '  <div class="totals-row"><span>TVA (20 %) :</span><span>' + _formatMoney(totals.montantTVA) + '</span></div>';
    html += '  <div class="totals-row totals-row--ttc"><span><strong>Total TTC :</strong></span><span><strong>' + _formatMoney(totals.totalTTC) + '</strong></span></div>';
    html += '</div>';

    return html;
  }

  /**
   * Genere le HTML de l'onglet Signature de la modale de detail.
   * @param {Object} intervention — Donnees de l'intervention.
   * @returns {string} HTML.
   * @private
   */
  function _renderSignatureTab(intervention) {
    var signatures = intervention.signatures || {};
    var html = '';

    html += '<div class="signatures-grid">';

    html += '  <div class="signature-block">';
    html += '    <h4>Signature du technicien</h4>';
    if (signatures.technicien) {
      html += '    <img src="' + signatures.technicien + '" alt="Signature technicien" class="signature-image" />';
    } else {
      html += '    <p class="text-muted">Non sign\u00e9.</p>';
    }
    html += '  </div>';

    html += '  <div class="signature-block">';
    html += '    <h4>Signature du client</h4>';
    if (signatures.client) {
      html += '    <img src="' + signatures.client + '" alt="Signature client" class="signature-image" />';
    } else {
      html += '    <p class="text-muted">Non sign\u00e9.</p>';
    }
    html += '  </div>';

    html += '</div>';

    return html;
  }

  /**
   * Met en place les ecouteurs internes de la modale de detail.
   * @private
   */
  function _setupModalListeners() {
    var modal = document.getElementById('modal-intervention-detail');
    if (!modal) return;

    /* Fermeture */
    modal.addEventListener('click', function (event) {
      var target = event.target.closest('[data-action="close-modal"]');
      if (target || event.target === modal) {
        modal.remove();
      }
    });

    /* Navigation par onglets */
    var tabs = modal.querySelectorAll('.modal__tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        var tabName = this.dataset.tab;

        /* Desactiver tous les onglets */
        var allTabs = modal.querySelectorAll('.modal__tab');
        var allContents = modal.querySelectorAll('.modal__tab-content');
        for (var j = 0; j < allTabs.length; j++) {
          allTabs[j].classList.remove('modal__tab--active');
          allTabs[j].style.color = '#666';
          allTabs[j].style.borderBottomColor = 'transparent';
        }
        for (var k = 0; k < allContents.length; k++) {
          allContents[k].style.display = 'none';
        }

        /* Activer l'onglet selectionne */
        this.classList.add('modal__tab--active');
        this.style.color = '#1565C0';
        this.style.borderBottomColor = '#1565C0';
        var content = document.getElementById('tab-' + tabName);
        if (content) {
          content.style.display = 'block';
        }
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Utilitaires internes                                              */
  /* ------------------------------------------------------------------ */

  /**
   * Echappe les caracteres HTML speciaux pour eviter les injections XSS.
   * @param {string} str — Chaine a echapper.
   * @returns {string} Chaine echappee.
   * @private
   */
  function _escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  /**
   * Formate une date ISO en JJ/MM/AAAA.
   * @param {string} dateStr — Date ISO.
   * @returns {string} Date formatee.
   * @private
   */
  function _formatDate(dateStr) {
    if (!dateStr) return '—';
    try {
      var d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      var jour = String(d.getDate()).padStart(2, '0');
      var mois = String(d.getMonth() + 1).padStart(2, '0');
      return jour + '/' + mois + '/' + d.getFullYear();
    } catch (e) {
      return dateStr;
    }
  }

  /**
   * Formate un montant en euros.
   * @param {number} amount — Montant.
   * @returns {string} Montant formate.
   * @private
   */
  function _formatMoney(amount) {
    if (amount === undefined || amount === null) return '0,00 \u20ac';
    try {
      return parseFloat(amount).toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }) + ' \u20ac';
    } catch (e) {
      return String(amount) + ' \u20ac';
    }
  }

  /**
   * Retourne le libelle francais d'un type d'intervention.
   * @param {string} typeValue — Valeur du type.
   * @returns {string} Libelle.
   * @private
   */
  function _getTypeLabel(typeValue) {
    if (!typeValue) return '—';
    var types = INERCIYA_CONFIG.typesIntervention || [];
    for (var i = 0; i < types.length; i++) {
      if (types[i].value === typeValue) return types[i].label;
    }
    return typeValue;
  }

  /**
   * Retourne l'icone de tri pour un en-tete de colonne.
   * @param {string} column — Nom de la colonne.
   * @returns {string} HTML de l'icone.
   * @private
   */
  function _sortIcon(column) {
    if (_sortColumn !== column) {
      return '<i class="fas fa-sort table__sort-icon"></i>';
    }
    var icon = _sortOrder === 'asc' ? 'fa-sort-up' : 'fa-sort-down';
    return '<i class="fas ' + icon + ' table__sort-icon table__sort-icon--active"></i>';
  }

  /* ------------------------------------------------------------------ */
  /*  Modal d'envoi email                                               */
  /* ------------------------------------------------------------------ */

  function _showEmailModal(interventionId, preselect, prefillEmail) {
    var iv = Intervention.getById(interventionId);
    if (!iv) {
      if (typeof Utils !== 'undefined' && Utils.showToast) Utils.showToast('Intervention introuvable.', 'error');
      return;
    }
    var client = iv.client || {};
    var email = prefillEmail || client.email || '';
    var pre = preselect || 'rapport';

    var html = '';
    html += '<div class="modal-overlay" id="modal-email" style="position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.5);padding:16px;">';
    html += '<div style="background:#fff;border-radius:12px;max-width:500px;width:95%;padding:24px;position:relative;">';
    html += '<button type="button" data-action="close-email" style="position:absolute;top:12px;right:12px;background:none;border:none;font-size:22px;cursor:pointer;color:#999;">&times;</button>';
    html += '<h2 style="margin:0 0 16px;font-size:18px;color:#1a3a5c;">Envoyer par email</h2>';
    html += '<p style="font-size:14px;color:#666;margin-bottom:16px;">Intervention ' + _escapeHtml(iv.numero) + ' — ' + _escapeHtml(client.nom || '') + '</p>';

    html += '<div style="margin-bottom:12px;">';
    html += '<label style="display:block;font-weight:600;margin-bottom:4px;font-size:14px;">Email du destinataire</label>';
    html += '<input type="email" id="email-recipient" value="' + _escapeHtml(email) + '" placeholder="adresse@email.com" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;font-size:14px;"/>';
    html += '</div>';

    html += '<div style="margin-bottom:16px;">';
    html += '<label style="display:block;font-weight:600;margin-bottom:8px;font-size:14px;">Document(s) à envoyer</label>';
    html += '<label style="display:block;padding:6px 0;font-size:14px;cursor:pointer;"><input type="checkbox" name="email-doc" value="rapport"' + (pre === 'rapport' ? ' checked' : '') + ' style="margin-right:8px;"/> Rapport d\'intervention</label>';
    html += '<label style="display:block;padding:6px 0;font-size:14px;cursor:pointer;"><input type="checkbox" name="email-doc" value="devis"' + (pre === 'devis' ? ' checked' : '') + ' style="margin-right:8px;"/> Devis</label>';
    html += '<label style="display:block;padding:6px 0;font-size:14px;cursor:pointer;"><input type="checkbox" name="email-doc" value="facture"' + (pre === 'facture' ? ' checked' : '') + ' style="margin-right:8px;"/> Facture</label>';
    html += '</div>';

    html += '<div style="margin-bottom:12px;">';
    html += '<label style="display:block;font-weight:600;margin-bottom:4px;font-size:14px;">Message (optionnel)</label>';
    html += '<textarea id="email-message" rows="3" placeholder="Message personnalisé..." style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;font-size:14px;resize:vertical;"></textarea>';
    html += '</div>';

    html += '<div style="display:flex;gap:8px;justify-content:flex-end;">';
    html += '<button type="button" data-action="close-email" style="padding:10px 20px;border:1px solid #ddd;border-radius:6px;background:#fff;cursor:pointer;font-size:14px;">Annuler</button>';
    html += '<button type="button" id="btn-send-email" data-id="' + iv.id + '" style="padding:10px 20px;border:none;border-radius:6px;background:#1565C0;color:#fff;cursor:pointer;font-size:14px;font-weight:600;">Envoyer</button>';
    html += '</div>';
    html += '</div></div>';

    var existing = document.getElementById('modal-email');
    if (existing) existing.remove();
    var wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    document.body.appendChild(wrapper.firstElementChild);

    var modal = document.getElementById('modal-email');
    requestAnimationFrame(function () { modal.classList.add('active'); });

    /* Fermeture */
    modal.addEventListener('click', function (e) {
      var target = e.target.closest('[data-action="close-email"]');
      if (target || e.target === modal) modal.remove();
    });

    /* Envoi */
    document.getElementById('btn-send-email').addEventListener('click', function () {
      var recipient = document.getElementById('email-recipient').value.trim();
      if (!recipient) {
        if (typeof Utils !== 'undefined' && Utils.showToast) Utils.showToast('Veuillez saisir une adresse email.', 'error');
        return;
      }
      var docs = [];
      var checkboxes = modal.querySelectorAll('input[name="email-doc"]:checked');
      for (var c = 0; c < checkboxes.length; c++) docs.push(checkboxes[c].value);
      if (docs.length === 0) {
        if (typeof Utils !== 'undefined' && Utils.showToast) Utils.showToast('Veuillez sélectionner au moins un document.', 'error');
        return;
      }
      var message = document.getElementById('email-message').value.trim();
      var id = interventionId;

      if (typeof Email !== 'undefined' && Email.sendIntervention) {
        Email.sendIntervention(id, { recipient: recipient, documents: docs, message: message });
      }
      if (typeof Utils !== 'undefined' && Utils.showToast) {
        Utils.showToast('Email envoyé à ' + recipient, 'success');
      }
      modal.remove();
    });
  }

  /* ------------------------------------------------------------------ */
  /*  API publique                                                      */
  /* ------------------------------------------------------------------ */

  return {
    init: init,
    renderKPIs: renderKPIs,
    renderTable: renderTable,
    applyFilters: applyFilters,
    sortBy: sortBy,
    paginate: paginate,
    openDetails: openDetails,
    changeStatus: changeStatus,
    setupEventListeners: setupEventListeners,
    _showEmailModal: _showEmailModal
  };
})();
