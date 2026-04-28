/**
 * @file templates.js
 * @description Générateur de templates HTML pour l'application INERCIYA.
 * Chaque méthode retourne une chaîne HTML complète prête à être injectée dans le DOM.
 * Utilise des icônes SVG inline et un design responsive.
 * @author INERCIYA
 * @version 1.0.0
 * @requires INERCIYA_CONFIG
 * @requires Utils
 */

/**
 * Objet global contenant tous les générateurs de templates HTML de l'application.
 * @global
 * @namespace Templates
 */
const Templates = (function () {
  'use strict';

  /* ──────────────────────────────────────────────
   *  ICÔNES SVG RÉUTILISABLES
   * ────────────────────────────────────────────── */

  /**
   * Icône SVG de clé à molette dans un cercle (logo).
   * @param {number} size — Taille en pixels
   * @returns {string} Chaîne SVG
   */
  function _svgLogo(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="50" cy="50" r="48" stroke="#1565C0" stroke-width="3" fill="#E3F2FD"/>' +
      '<path d="M62 28c-5.5 0-10.2 3.4-12.1 8.2L33.5 52.6a8 8 0 1 0 11.3 11.3L61.2 47.5c4.8-1.9 8.2-6.6 8.2-12.1 0-1.4-.2-2.7-.6-4l-5.4 5.4-4.2-4.2 5.4-5.4c-1.3-.4-2.6-.6-4-.6z" fill="#1565C0"/>' +
      '</svg>';
  }

  /**
   * Icône SVG d'outils (tournevis + clé).
   * @param {number} size — Taille en pixels
   * @returns {string} Chaîne SVG
   */
  function _svgTools(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M18 6l-2 8-8 2 4 4 8 8 4-4-2-8 8-2-4-4z" fill="#1565C0" opacity="0.8"/>' +
      '<rect x="24" y="20" width="6" height="20" rx="2" transform="rotate(-45 24 20)" fill="#1565C0"/>' +
      '<path d="M8 34l-2 8 8-2 16-16-6-6z" fill="#1565C0"/>' +
      '</svg>';
  }

  /**
   * Icône SVG de dossier.
   * @param {number} size — Taille en pixels
   * @returns {string} Chaîne SVG
   */
  function _svgFolder(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M6 10h14l4 4h18a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z" fill="#FF6F00"/>' +
      '<path d="M4 18h40v20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V18z" fill="#FFA726"/>' +
      '</svg>';
  }

  /**
   * Icône SVG d'appareil photo.
   * @param {number} size — Taille en pixels
   * @returns {string} Chaîne SVG
   */
  function _svgCamera(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="4" y="14" width="40" height="26" rx="4" fill="#78909C"/>' +
      '<circle cx="24" cy="27" r="8" fill="#ECEFF1"/>' +
      '<circle cx="24" cy="27" r="5" fill="#546E7A"/>' +
      '<path d="M16 14l2-4h12l2 4" fill="#546E7A"/>' +
      '</svg>';
  }

  /**
   * Icône SVG de recherche (loupe).
   * @param {number} size — Taille en pixels
   * @returns {string} Chaîne SVG
   */
  function _svgSearch(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="10" cy="10" r="7" stroke="#999" stroke-width="2"/>' +
      '<line x1="15" y1="15" x2="21" y2="21" stroke="#999" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>';
  }

  /**
   * Icône SVG de suppression (croix).
   * @param {number} size — Taille en pixels
   * @param {string} color — Couleur du trait
   * @returns {string} Chaîne SVG
   */
  function _svgDelete(size, color) {
    color = color || '#e53935';
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<line x1="6" y1="6" x2="18" y2="18" stroke="' + color + '" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="18" y1="6" x2="6" y2="18" stroke="' + color + '" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>';
  }

  /**
   * Icône SVG de menu hamburger.
   * @param {number} size — Taille en pixels
   * @returns {string} Chaîne SVG
   */
  function _svgMenu(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<line x1="3" y1="6" x2="21" y2="6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="3" y1="12" x2="21" y2="12" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="3" y1="18" x2="21" y2="18" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>';
  }

  /**
   * Icône SVG de signature (stylo).
   * @param {number} size — Taille en pixels
   * @returns {string} Chaîne SVG
   */
  function _svgSignature(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M3 21h18M5 17l10-10 2 2-10 10H5v-2z" stroke="#1565C0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M13 5l2-2 2 2-2 2z" fill="#1565C0"/>' +
      '</svg>';
  }

  /**
   * Icône SVG ajout (+).
   * @param {number} size — Taille en pixels
   * @returns {string} Chaîne SVG
   */
  function _svgPlus(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<line x1="12" y1="5" x2="12" y2="19" stroke="#1565C0" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="5" y1="12" x2="19" y2="12" stroke="#1565C0" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ──────────────────────────────────────────────
   *  UTILITAIRES INTERNES
   * ────────────────────────────────────────────── */

  /**
   * Échappe les caractères HTML dangereux.
   * @param {string} str — Chaîne à échapper
   * @returns {string} Chaîne sécurisée
   */
  function _esc(str) {
    if (!str && str !== 0) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Retourne la date/heure actuelle formatée pour un champ datetime-local.
   * @returns {string} Format YYYY-MM-DDTHH:MM
   */
  function _nowDatetimeLocal() {
    return _toDatetimeLocal(new Date());
  }

  /**
   * Convertit une date (ou chaîne ISO) au format datetime-local (YYYY-MM-DDTHH:MM).
   * @param {Date|string} input — Date ou chaîne ISO
   * @returns {string} Format YYYY-MM-DDTHH:MM
   */
  function _toDatetimeLocal(input) {
    var d = input instanceof Date ? input : new Date(input);
    if (isNaN(d.getTime())) return '';
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /**
   * Formate un nombre en euros (ex : 1 234,56 €).
   * @param {number} n — Montant
   * @returns {string} Montant formaté
   */
  function _formatEuro(n) {
    if (n === null || n === undefined || isNaN(n)) return '0,00 €';
    return parseFloat(n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  }

  /**
   * Retourne le libellé d'un type d'intervention à partir de sa valeur.
   * @param {string} value — Valeur du type
   * @returns {string} Libellé lisible
   */
  function _typeLabel(value) {
    if (!value) return '';
    var types = INERCIYA_CONFIG.typesIntervention;
    for (var i = 0; i < types.length; i++) {
      if (types[i].value === value) return types[i].label;
    }
    return value;
  }

  /**
   * Génère les options HTML pour le select des types d'intervention.
   * @param {string} [selected] — Valeur pré-sélectionnée
   * @returns {string} Options HTML
   */
  function _typeOptions(selected) {
    var html = '<option value="">— Choisir un type —</option>';
    var types = INERCIYA_CONFIG.typesIntervention;
    for (var i = 0; i < types.length; i++) {
      var sel = (selected && selected === types[i].value) ? ' selected' : '';
      html += '<option value="' + _esc(types[i].value) + '"' + sel + '>' + _esc(types[i].label) + '</option>';
    }
    return html;
  }

  /**
   * Génère un badge de statut HTML.
   * @param {string} status — Statut de l'intervention
   * @returns {string} HTML du badge
   */
  function _statusBadge(status) {
    var colors = {
      brouillon: '#78909C',
      envoye: '#1565C0',
      approuve: '#2E7D32',
      facture: '#FF6F00'
    };
    var labels = {
      brouillon: 'Brouillon',
      envoye: 'Envoyé',
      approuve: 'Approuvé',
      facture: 'Facturé'
    };
    var color = colors[status] || '#999';
    var label = labels[status] || status || 'Inconnu';
    return '<span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600;color:#fff;background:' + color + ';">' + _esc(label) + '</span>';
  }

  /**
   * Génère la barre de navigation.
   * @param {string} title — Titre affiché
   * @param {boolean} [showMenu=false] — Afficher le menu hamburger
   * @returns {string} HTML de la navbar
   */
  function _navbar(title, showMenu) {
    var menuBtn = showMenu
      ? '<button id="btn-menu" style="background:none;border:none;cursor:pointer;padding:4px;" aria-label="Menu">' + _svgMenu(24) + '</button>'
      : '';
    return '<nav style="background:#1565C0;color:#fff;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 2px 8px rgba(0,0,0,0.15);">' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<svg width="28" height="28" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="48" stroke="#fff" stroke-width="3" fill="none"/><path d="M62 28c-5.5 0-10.2 3.4-12.1 8.2L33.5 52.6a8 8 0 1 0 11.3 11.3L61.2 47.5c4.8-1.9 8.2-6.6 8.2-12.1 0-1.4-.2-2.7-.6-4l-5.4 5.4-4.2-4.2 5.4-5.4c-1.3-.4-2.6-.6-4-.6z" fill="#fff"/></svg>' +
        '<span style="font-family:Syne,sans-serif;font-size:18px;font-weight:700;">' + _esc(title) + '</span>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;">' +
        menuBtn +
      '</div>' +
      '</nav>';
  }

  /* ──────────────────────────────────────────────
   *  TEMPLATES PUBLICS
   * ────────────────────────────────────────────── */

  /**
   * Page de connexion / sélection du profil.
   * Affiche le logo, le titre, le sous-titre et deux cartes (Technicien / Secrétaire).
   * @returns {string} HTML complet de la page de login
   */
  function loginPage() {
    return '<div id="page-login" style="min-height:100vh;background:linear-gradient(135deg,#E3F2FD 0%,#f5f5f5 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;font-family:\'Inter\',sans-serif;">' +

      /* Logo */
      '<div style="margin-bottom:24px;">' +
        _svgLogo(100) +
      '</div>' +

      /* Titre */
      '<h1 style="font-family:\'Syne\',sans-serif;color:#1565C0;font-size:28px;margin:0 0 8px 0;text-align:center;">Gestion des Interventions</h1>' +
      '<p style="color:#777;font-size:16px;margin:0 0 40px 0;text-align:center;">Sélectionnez votre profil</p>' +

      /* Cartes */
      '<div style="display:flex;flex-wrap:wrap;gap:24px;justify-content:center;max-width:700px;width:100%;">' +

        /* Technicien */
        '<div style="flex:1 1 280px;max-width:320px;background:#fff;border-radius:12px;border-left:4px solid #1565C0;padding:28px 24px;box-shadow:0 2px 12px rgba(0,0,0,0.08);display:flex;flex-direction:column;align-items:center;text-align:center;">' +
          _svgTools(48) +
          '<h2 style="font-family:\'Syne\',sans-serif;font-size:20px;margin:16px 0 8px 0;color:#333;">Technicien</h2>' +
          '<p style="color:#666;font-size:14px;margin:0 0 20px 0;">Remplir rapports d\'intervention</p>' +
          '<button id="btn-login-technicien" onclick="Auth.setRole(\'technicien\');App.navigateTo(\'#/technicien/nouveau\')" style="background:#1565C0;color:#fff;border:none;border-radius:8px;padding:12px 32px;font-size:15px;font-weight:600;cursor:pointer;transition:opacity .2s;" onmouseover="this.style.opacity=\'0.85\'" onmouseout="this.style.opacity=\'1\'">Accéder</button>' +
        '</div>' +

        /* Secrétaire */
        '<div style="flex:1 1 280px;max-width:320px;background:#fff;border-radius:12px;border-left:4px solid #FF6F00;padding:28px 24px;box-shadow:0 2px 12px rgba(0,0,0,0.08);display:flex;flex-direction:column;align-items:center;text-align:center;">' +
          _svgFolder(48) +
          '<h2 style="font-family:\'Syne\',sans-serif;font-size:20px;margin:16px 0 8px 0;color:#333;">Secrétaire</h2>' +
          '<p style="color:#666;font-size:14px;margin:0 0 20px 0;">Gérer rapports et documents</p>' +
          '<button id="btn-login-secretaire" onclick="Auth.setRole(\'secretaire\');App.navigateTo(\'#/secretaire/dashboard\')" style="background:#FF6F00;color:#fff;border:none;border-radius:8px;padding:12px 32px;font-size:15px;font-weight:600;cursor:pointer;transition:opacity .2s;" onmouseover="this.style.opacity=\'0.85\'" onmouseout="this.style.opacity=\'1\'">Accéder</button>' +
        '</div>' +

      '</div>' +

      /* Pied de page */
      '<footer style="margin-top:48px;color:#aaa;font-size:13px;text-align:center;">&copy; 2026 INERCIYA &mdash; contact@inerciya.com</footer>' +
    '</div>';
  }

  /**
   * Formulaire d'intervention technicien (création ou édition).
   * @param {Object|null} [intervention=null] — Intervention existante pour pré-remplissage (null = création)
   * @returns {string} HTML complet du formulaire
   */
  function technicienForm(intervention) {
    var isEdit = intervention !== null && intervention !== undefined;
    var iv = intervention || {};
    var client = iv.client || {};
    var equip = iv.equipement || {};
    var pieces = iv.pieces || [];
    var photos = iv.photos || [];
    var signatureData = iv.signature || null;
    var pageTitle = isEdit ? 'Modifier Intervention' : 'Nouvelle Intervention';

    /** Génère une option pour les types */
    var typeOpts = _typeOptions(iv.type);

    /** Génère les lignes de pièces existantes */
    var piecesRows = '';
    for (var p = 0; p < pieces.length; p++) {
      var pc = pieces[p];
      var montant = (parseFloat(pc.quantite) || 0) * (parseFloat(pc.prixUnitaireHT) || 0);
      piecesRows += '<tr data-piece-index="' + p + '">' +
        '<td style="padding:8px;"><input type="text" class="piece-designation" value="' + _esc(pc.designation) + '" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:4px;"/></td>' +
        '<td style="padding:8px;"><input type="number" class="piece-qte" value="' + _esc(pc.quantite) + '" min="0" step="1" style="width:70px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:center;"/></td>' +
        '<td style="padding:8px;"><input type="number" class="piece-prix" value="' + _esc(pc.prixUnitaireHT) + '" min="0" step="0.01" style="width:90px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:right;"/></td>' +
        '<td style="padding:8px;text-align:right;font-weight:600;" class="piece-montant">' + _formatEuro(montant) + '</td>' +
        '<td style="padding:8px;text-align:center;"><button type="button" class="btn-delete-piece" data-index="' + p + '" style="background:none;border:none;cursor:pointer;" aria-label="Supprimer">' + _svgDelete(20) + '</button></td>' +
      '</tr>';
    }

    /** Calculs existants */
    var totalPiecesHT = 0;
    for (var pi = 0; pi < pieces.length; pi++) {
      totalPiecesHT += (parseFloat(pieces[pi].quantite) || 0) * (parseFloat(pieces[pi].prixUnitaireHT) || 0);
    }
    var heuresMO = iv.heuresMO || 0;
    var tauxHoraire = iv.tauxHoraire || INERCIYA_CONFIG.tauxHoraire;
    var totalMO = heuresMO * tauxHoraire;
    var totalHT = totalPiecesHT + totalMO;
    var totalTVA = totalHT * INERCIYA_CONFIG.tauxTVA;
    var totalTTC = totalHT + totalTVA;

    /** Aperçu photos */
    var photosPreview = '';
    if (photos.length > 0) {
      photosPreview = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;">';
      for (var ph = 0; ph < photos.length; ph++) {
        photosPreview += '<div style="position:relative;border-radius:6px;overflow:hidden;aspect-ratio:4/3;background:#f0f0f0;">' +
          '<img src="' + _esc(photos[ph].dataUrl || photos[ph].src || '') + '" alt="Photo ' + (ph + 1) + '" style="width:100%;height:100%;object-fit:cover;"/>' +
        '</div>';
      }
      photosPreview += '</div>';
    }

    /** Aperçu signature */
    var signaturePreview = '';
    if (signatureData) {
      signaturePreview = '<div style="margin-top:12px;text-align:center;">' +
        '<img src="' + _esc(signatureData) + '" alt="Signature" style="max-width:300px;border:1px solid #ddd;border-radius:6px;"/>' +
        '<p style="color:#2E7D32;font-size:13px;margin-top:6px;">&#10003; Signature enregistrée</p>' +
      '</div>';
    } else {
      signaturePreview = '<p style="color:#999;font-size:13px;margin-top:8px;">Aucune signature enregistrée</p>';
    }

    return '<div id="page-technicien-form">' +

      /* Navbar */
      _navbar(pageTitle, true) +

      '<div style="max-width:900px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

      /* Bouton retour en haut */
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px;">' +
        '<button type="button" id="btn-retour-tech" style="background:#fff;border:1px solid #1565C0;color:#1565C0;border-radius:8px;padding:10px 18px;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">' +
          '<span style="font-size:18px;line-height:1;">&larr;</span> Retour' +
        '</button>' +
        (isEdit ? '' : '<span style="font-size:13px;color:#777;font-style:italic;">Nouvelle intervention — Pensez à sauvegarder en brouillon</span>') +
      '</div>' +

      /* ─── Section 1 : Informations intervention ─── */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#1565C0;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E3F2FD;">1. Informations intervention</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">N° Intervention</label>' +
            '<input type="text" id="field-numero" value="' + _esc(iv.numero || '') + '" readonly style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;background:#f5f5f5;box-sizing:border-box;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Date et heure</label>' +
            '<input type="datetime-local" id="field-date" value="' + _esc(iv.date ? _toDatetimeLocal(iv.date) : _nowDatetimeLocal()) + '" data-validate="required" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Type d\'intervention</label>' +
            '<select id="field-type" data-validate="required" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;background:#fff;">' +
              typeOpts +
            '</select>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Nom du technicien</label>' +
            '<input type="text" id="field-technicien" value="' + _esc(iv.technicien || '') + '" data-validate="required" placeholder="Prénom Nom" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* ─── Section 2 : Informations client ─── */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#1565C0;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E3F2FD;">2. Informations client</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div style="grid-column:1/-1;">' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Nom du client</label>' +
            '<input type="text" id="field-client-nom" value="' + _esc(client.nom) + '" data-validate="required" placeholder="Nom complet ou raison sociale" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
          '<div style="grid-column:1/-1;">' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Adresse</label>' +
            '<input type="text" id="field-client-adresse" value="' + _esc(client.adresse) + '" data-validate="required" placeholder="Numéro et rue" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Code postal</label>' +
            '<input type="text" id="field-client-cp" value="' + _esc(client.codePostal) + '" data-validate="codePostal" placeholder="75000" maxlength="5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Ville</label>' +
            '<input type="text" id="field-client-ville" value="' + _esc(client.ville) + '" data-validate="required" placeholder="Ville" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Téléphone</label>' +
            '<input type="tel" id="field-client-telephone" value="' + _esc(client.telephone) + '" data-validate="telephone" placeholder="06 12 34 56 78" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Email</label>' +
            '<input type="email" id="field-client-email" value="' + _esc(client.email) + '" data-validate="email" placeholder="client@email.com" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* ─── Section 3 : Équipement (pliable) ─── */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 id="toggle-equipement" style="font-family:\'Syne\',sans-serif;font-size:18px;color:#1565C0;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E3F2FD;cursor:pointer;user-select:none;">3. Équipement <span style="font-size:14px;color:#999;">&#9660;</span></h2>' +
        '<div id="section-equipement" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Type d\'équipement</label>' +
            '<input type="text" id="field-equip-type" value="' + _esc(equip.type) + '" placeholder="Ex: Chaudière murale" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Marque</label>' +
            '<input type="text" id="field-equip-marque" value="' + _esc(equip.marque) + '" placeholder="Ex: Saunier Duval" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Modèle</label>' +
            '<input type="text" id="field-equip-modele" value="' + _esc(equip.modele) + '" placeholder="Ex: ThemaPlus F25" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">N° de série</label>' +
            '<input type="text" id="field-equip-serie" value="' + _esc(equip.numeroSerie) + '" placeholder="Numéro de série" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* ─── Section 4 : Constat et travaux ─── */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#1565C0;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E3F2FD;">4. Constat et travaux</h2>' +
        '<div style="margin-bottom:16px;">' +
          '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Constat <span style="color:#e53935;">*</span></label>' +
          '<textarea id="field-constat" data-validate="required,minLength:10" rows="4" placeholder="Décrivez le constat sur site (min. 10 caractères)..." style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;resize:vertical;font-family:inherit;box-sizing:border-box;">' + _esc(iv.constat) + '</textarea>' +
        '</div>' +
        '<div style="margin-bottom:16px;">' +
          '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Travaux effectués <span style="color:#e53935;">*</span></label>' +
          '<textarea id="field-travaux-effectues" data-validate="required,minLength:10" rows="4" placeholder="Détaillez les travaux réalisés (min. 10 caractères)..." style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;resize:vertical;font-family:inherit;box-sizing:border-box;">' + _esc(iv.travauxEffectues) + '</textarea>' +
        '</div>' +
        '<div style="border-left:4px solid #FF6F00;padding-left:16px;">' +
          '<label style="display:block;font-size:13px;font-weight:600;color:#FF6F00;margin-bottom:4px;">Travaux à prévoir</label>' +
          '<textarea id="field-travaux-prevoir" rows="3" placeholder="Travaux recommandés pour une prochaine intervention (optionnel)..." style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;resize:vertical;font-family:inherit;box-sizing:border-box;">' + _esc(iv.travauxPrevoir) + '</textarea>' +
        '</div>' +
      '</section>' +

      /* ─── Section 5 : Pièces et matériaux ─── */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#1565C0;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E3F2FD;">5. Pièces et matériaux</h2>' +
        '<div style="overflow-x:auto;">' +
          '<table id="table-pieces" style="width:100%;border-collapse:collapse;font-size:14px;">' +
            '<thead>' +
              '<tr style="background:#E3F2FD;">' +
                '<th style="padding:10px;text-align:left;font-weight:600;">Désignation</th>' +
                '<th style="padding:10px;text-align:center;font-weight:600;width:80px;">Qté</th>' +
                '<th style="padding:10px;text-align:right;font-weight:600;width:110px;">Prix unit. HT</th>' +
                '<th style="padding:10px;text-align:right;font-weight:600;width:110px;">Montant HT</th>' +
                '<th style="padding:10px;width:50px;"></th>' +
              '</tr>' +
            '</thead>' +
            '<tbody id="pieces-body">' +
              piecesRows +
            '</tbody>' +
          '</table>' +
        '</div>' +
        '<button type="button" id="btn-ajouter-piece" style="margin-top:12px;display:inline-flex;align-items:center;gap:6px;background:none;border:2px dashed #1565C0;border-radius:6px;padding:10px 18px;color:#1565C0;font-weight:600;font-size:14px;cursor:pointer;">' +
          _svgPlus(16) + ' Ajouter une pièce' +
        '</button>' +

        /* Main-d'oeuvre */
        '<div style="margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:400px;">' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Heures MO</label>' +
            '<input type="number" id="field-heures-mo" value="' + _esc(heuresMO) + '" min="0" step="0.5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;text-align:center;"/>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Taux horaire (€)</label>' +
            '<input type="number" id="field-taux-horaire" value="' + _esc(tauxHoraire) + '" min="0" step="0.5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;text-align:center;"/>' +
          '</div>' +
        '</div>' +

        /* Totaux */
        '<div id="calculs-block" style="margin-top:20px;background:#f8f9fa;border-radius:8px;padding:16px;max-width:350px;margin-left:auto;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">Total pièces HT</span><span id="total-pieces-ht" style="font-weight:600;">' + _formatEuro(totalPiecesHT) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">Total MO HT</span><span id="total-mo-ht" style="font-weight:600;">' + _formatEuro(totalMO) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;border-top:1px solid #ddd;padding-top:6px;"><span style="font-weight:600;">Total HT</span><span id="total-ht" style="font-weight:700;">' + _formatEuro(totalHT) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">TVA (' + (INERCIYA_CONFIG.tauxTVA * 100) + '%)</span><span id="total-tva">' + _formatEuro(totalTVA) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;border-top:2px solid #1565C0;padding-top:8px;margin-top:4px;"><span style="font-weight:700;font-size:16px;color:#1565C0;">Total TTC</span><span id="total-ttc" style="font-weight:700;font-size:16px;color:#1565C0;">' + _formatEuro(totalTTC) + '</span></div>' +
        '</div>' +
      '</section>' +

      /* ─── Section 6 : Photos ─── */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#1565C0;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E3F2FD;">6. Photos</h2>' +
        '<button type="button" id="btn-go-photos" onclick="App.saveCurrentFormState();App.navigateTo(\'#/technicien/photos/\'+App.getCurrentInterventionId())" style="display:inline-flex;align-items:center;gap:8px;background:#E3F2FD;border:1px solid #1565C0;border-radius:8px;padding:12px 20px;color:#1565C0;font-weight:600;font-size:14px;cursor:pointer;">' +
          _svgCamera(20) + ' Gérer les photos <span style="background:#1565C0;color:#fff;border-radius:10px;padding:2px 8px;font-size:12px;margin-left:4px;">' + photos.length + '/' + INERCIYA_CONFIG.maxPhotos + '</span>' +
        '</button>' +
        photosPreview +
      '</section>' +

      /* ─── Section 7 : Signature ─── */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#1565C0;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E3F2FD;">7. Signature client</h2>' +
        '<button type="button" id="btn-go-signature" onclick="App.saveCurrentFormState();App.navigateTo(\'#/technicien/signature/\'+App.getCurrentInterventionId())" style="display:inline-flex;align-items:center;gap:8px;background:#E3F2FD;border:1px solid #1565C0;border-radius:8px;padding:12px 20px;color:#1565C0;font-weight:600;font-size:14px;cursor:pointer;">' +
          _svgSignature(20) + ' Recueillir la signature' +
        '</button>' +
        signaturePreview +
      '</section>' +

      /* ─── Barre d'actions ─── */
      '<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:20px 0 40px 0;">' +
        '<button type="button" id="btn-abandonner" style="background:#fff;color:#e53935;border:2px solid #e53935;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;transition:all .2s;" onmouseover="this.style.background=\'#e53935\';this.style.color=\'#fff\'" onmouseout="this.style.background=\'#fff\';this.style.color=\'#e53935\'">Abandonner</button>' +
        '<button type="button" id="btn-sauvegarder" onclick="App.saveDraft()" style="background:#78909C;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;transition:opacity .2s;" onmouseover="this.style.opacity=\'0.85\'" onmouseout="this.style.opacity=\'1\'">Sauvegarder brouillon</button>' +
        '<button type="button" id="btn-envoyer" onclick="App.sendReport()" style="background:#FF6F00;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;transition:opacity .2s;" onmouseover="this.style.opacity=\'0.85\'" onmouseout="this.style.opacity=\'1\'">Envoyer le rapport</button>' +
      '</div>' +

      '</div>' + /* fin max-width container */
    '</div>'; /* fin page */
  }

  /**
   * Page de gestion des photos d'une intervention.
   * Affiche une grille 2x3 avec des emplacements vides ou remplis.
   * @param {string} interventionId — Identifiant de l'intervention
   * @returns {string} HTML complet de la page photos
   */
  function photosPage(interventionId) {
    /** Récupération des photos existantes */
    var photos = [];
    try {
      var iv = Storage.getById('interventions', interventionId);
      if (iv && iv.photos) photos = iv.photos;
    } catch (e) { /* pas de données */ }

    var maxPhotos = INERCIYA_CONFIG.maxPhotos;
    var slots = '';

    for (var i = 0; i < maxPhotos; i++) {
      var photo = photos[i] || null;
      if (photo) {
        /* Emplacement rempli */
        slots += '<div class="photo-slot" data-index="' + i + '" style="position:relative;background:#f0f0f0;border-radius:8px;overflow:hidden;aspect-ratio:4/3;">' +
          '<img src="' + _esc(photo.dataUrl || photo.src || '') + '" alt="Photo ' + (i + 1) + '" style="width:100%;height:100%;object-fit:cover;"/>' +
          '<div style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,0.6);padding:6px;">' +
            '<select class="photo-label-select" data-index="' + i + '" style="width:100%;padding:4px;border:none;border-radius:4px;font-size:12px;background:#fff;">' +
              '<option value="avant"' + (photo.label === 'avant' ? ' selected' : '') + '>Avant</option>' +
              '<option value="apres"' + (photo.label === 'apres' ? ' selected' : '') + '>Après</option>' +
              '<option value="detail"' + (photo.label === 'detail' ? ' selected' : '') + '>Détail</option>' +
              '<option value="general"' + (photo.label === 'general' || !photo.label ? ' selected' : '') + '>Général</option>' +
            '</select>' +
          '</div>' +
          '<button type="button" class="btn-delete-photo" data-index="' + i + '" style="position:absolute;top:4px;right:4px;background:rgba(255,255,255,0.9);border:none;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,0.2);">' +
            _svgDelete(16) +
          '</button>' +
        '</div>';
      } else {
        /* Emplacement vide */
        slots += '<div class="photo-slot photo-slot-empty" data-index="' + i + '" style="background:#fafafa;border:2px dashed #ccc;border-radius:8px;aspect-ratio:4/3;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;transition:border-color .2s;" onmouseover="this.style.borderColor=\'#1565C0\'" onmouseout="this.style.borderColor=\'#ccc\'">' +
          _svgCamera(36) +
          '<span style="margin-top:8px;font-size:13px;color:#999;">Ajouter</span>' +
        '</div>';
      }
    }

    return '<div id="page-photos">' +

      _navbar('Photos d\'intervention', false) +

      '<div style="max-width:600px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

        '<div style="text-align:center;margin-bottom:20px;">' +
          '<h2 style="font-family:\'Syne\',sans-serif;font-size:20px;color:#333;margin:0 0 4px 0;">Photos d\'intervention</h2>' +
          '<p style="color:#777;font-size:14px;margin:0;"><span id="photos-counter" style="font-weight:600;color:#1565C0;">' + photos.length + '</span> / ' + maxPhotos + ' photos</p>' +
        '</div>' +

        '<div id="photos-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;">' +
          slots +
        '</div>' +

        /* Input fichier caché */
        '<input type="file" id="photo-file-input" accept="image/*" capture="environment" style="display:none;"/>' +

        /* Boutons */
        '<div style="display:flex;gap:12px;justify-content:center;margin-top:24px;">' +
          '<button type="button" id="btn-photos-annuler" style="background:#eee;color:#555;border:none;border-radius:8px;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;">Annuler</button>' +
          '<button type="button" id="btn-photos-valider" style="background:#FF6F00;color:#fff;border:none;border-radius:8px;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;">Valider et retour</button>' +
        '</div>' +

      '</div>' +
    '</div>';
  }

  /**
   * Page de recueil de signature client.
   * Affiche un canvas de signature avec boutons effacer/valider.
   * @param {string} interventionId — Identifiant de l'intervention
   * @returns {string} HTML complet de la page signature
   */
  function signaturePage(interventionId) {
    return '<div id="page-signature">' +

      _navbar('Signature client', false) +

      '<div style="max-width:540px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

        '<div style="text-align:center;margin-bottom:20px;">' +
          '<h2 style="font-family:\'Syne\',sans-serif;font-size:20px;color:#333;margin:0 0 8px 0;">Signature du client</h2>' +
          '<p style="color:#777;font-size:14px;margin:0;">Veuillez signer dans le cadre ci-dessous avec votre doigt ou un stylet.</p>' +
        '</div>' +

        '<div style="background:#fff;border-radius:10px;padding:16px;box-shadow:0 1px 6px rgba(0,0,0,0.06);margin-bottom:20px;">' +
          '<canvas id="signature-canvas" width="500" height="200" style="width:100%;max-width:500px;height:200px;border:2px solid #ddd;border-radius:8px;cursor:crosshair;display:block;margin:0 auto;touch-action:none;background:#fff;"></canvas>' +
        '</div>' +

        '<div style="display:flex;gap:12px;justify-content:center;">' +
          '<button type="button" id="btn-signature-effacer" style="background:#78909C;color:#fff;border:none;border-radius:8px;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;">Effacer</button>' +
          '<button type="button" id="btn-signature-valider" style="background:#FF6F00;color:#fff;border:none;border-radius:8px;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;">Valider la signature</button>' +
        '</div>' +

        '<input type="hidden" id="field-intervention-id" value="' + _esc(interventionId) + '"/>' +

      '</div>' +
    '</div>';
  }

  /**
   * Page d'historique des interventions du technicien.
   * Affiche une liste de cartes triées par date décroissante avec recherche.
   * @param {Array<Object>} interventions — Liste des interventions
   * @returns {string} HTML complet de la page historique
   */
  function historiquePage(interventions) {
    var items = interventions || [];

    /* Tri par date décroissante */
    items.sort(function (a, b) {
      return (b.date || '').localeCompare(a.date || '');
    });

    var cards = '';
    if (items.length === 0) {
      cards = '<div style="text-align:center;padding:60px 20px;color:#999;">' +
        _svgFolder(48) +
        '<p style="margin-top:16px;font-size:16px;">Aucune intervention enregistrée</p>' +
        '<p style="font-size:14px;">Commencez par créer une nouvelle intervention.</p>' +
      '</div>';
    } else {
      for (var i = 0; i < items.length; i++) {
        var iv = items[i];
        var clientName = (iv.client && iv.client.nom) ? iv.client.nom : 'Client inconnu';
        var dateStr = iv.date ? new Date(iv.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
        var montant = iv.totalTTC || 0;
        cards += '<div class="intervention-card" data-id="' + _esc(iv.id) + '" style="background:#fff;border-radius:10px;padding:16px 20px;margin-bottom:12px;box-shadow:0 1px 6px rgba(0,0,0,0.06);cursor:pointer;transition:box-shadow .2s;border-left:4px solid #1565C0;" onmouseover="this.style.boxShadow=\'0 4px 16px rgba(0,0,0,0.12)\'" onmouseout="this.style.boxShadow=\'0 1px 6px rgba(0,0,0,0.06)\'">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;">' +
            '<div>' +
              '<div style="font-weight:700;font-size:15px;color:#333;">N° ' + _esc(iv.numero) + '</div>' +
              '<div style="font-size:13px;color:#777;margin-top:2px;">' + _esc(dateStr) + '</div>' +
            '</div>' +
            '<div style="text-align:right;">' +
              _statusBadge(iv.statut) +
            '</div>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;flex-wrap:wrap;gap:8px;">' +
            '<div>' +
              '<div style="font-size:14px;color:#555;">' + _esc(clientName) + '</div>' +
              '<div style="font-size:12px;color:#999;">' + _esc(_typeLabel(iv.type)) + '</div>' +
            '</div>' +
            '<div style="font-weight:700;font-size:16px;color:#1565C0;">' + _formatEuro(montant) + '</div>' +
          '</div>' +
        '</div>';
      }
    }

    return '<div id="page-historique">' +

      _navbar('Mes interventions', true) +

      '<div style="max-width:700px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

        /* Barre de recherche */
        '<div style="position:relative;margin-bottom:20px;">' +
          '<div style="position:absolute;left:12px;top:50%;transform:translateY(-50%);">' + _svgSearch(18) + '</div>' +
          '<input type="text" id="search-interventions" placeholder="Rechercher par n°, client, type..." style="width:100%;padding:12px 12px 12px 40px;border:1px solid #ddd;border-radius:8px;font-size:14px;box-sizing:border-box;"/>' +
        '</div>' +

        '<div id="interventions-list">' +
          cards +
        '</div>' +

      '</div>' +
    '</div>';
  }

  /**
   * Page tableau de bord secrétaire.
   * Contient les KPI, filtres et un conteneur de tableau (peuplés dynamiquement par Dashboard.init()).
   * @returns {string} HTML complet de la page dashboard
   */
  function dashboardPage() {
    var typeFilterOpts = '<option value="">Tous les types</option>';
    var types = INERCIYA_CONFIG.typesIntervention;
    for (var t = 0; t < types.length; t++) {
      typeFilterOpts += '<option value="' + _esc(types[t].value) + '">' + _esc(types[t].label) + '</option>';
    }

    return '<div id="page-dashboard">' +

      /* Navbar */
      '<nav style="background:#1565C0;color:#fff;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 2px 8px rgba(0,0,0,0.15);">' +
        '<div style="display:flex;align-items:center;gap:10px;">' +
          '<svg width="28" height="28" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="48" stroke="#fff" stroke-width="3" fill="none"/><path d="M62 28c-5.5 0-10.2 3.4-12.1 8.2L33.5 52.6a8 8 0 1 0 11.3 11.3L61.2 47.5c4.8-1.9 8.2-6.6 8.2-12.1 0-1.4-.2-2.7-.6-4l-5.4 5.4-4.2-4.2 5.4-5.4c-1.3-.4-2.6-.6-4-.6z" fill="#fff"/></svg>' +
          '<span style="font-family:Syne,sans-serif;font-size:18px;font-weight:700;">Tableau de Bord INERCIYA</span>' +
        '</div>' +
        '<button id="btn-logout" style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);color:#fff;border-radius:6px;padding:8px 16px;font-size:13px;cursor:pointer;">Déconnexion</button>' +
      '</nav>' +

      '<div style="max-width:1200px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

        /* Onglets de navigation */
        '<div style="display:flex;gap:4px;margin-bottom:20px;border-bottom:2px solid #e0e0e0;">' +
          '<button type="button" class="tab-link active" onclick="App.navigateTo(\'#/secretaire/dashboard\')" style="background:#1565C0;color:#fff;border:none;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;border-radius:8px 8px 0 0;">Interventions</button>' +
          '<button type="button" class="tab-link" onclick="App.navigateTo(\'#/secretaire/devis-list\')" style="background:#f5f5f5;color:#555;border:none;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;border-radius:8px 8px 0 0;">Devis</button>' +
          '<button type="button" class="tab-link" onclick="App.navigateTo(\'#/secretaire/factures-list\')" style="background:#f5f5f5;color:#555;border:none;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;border-radius:8px 8px 0 0;">Factures</button>' +
        '</div>' +

        /* KPI */
        '<div id="kpi-container" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-bottom:24px;">' +
          '<!-- KPI cards rendered by Dashboard.init() -->' +
        '</div>' +

        /* Filtres */
        '<div style="background:#fff;border-radius:10px;padding:16px 20px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);display:flex;flex-wrap:wrap;gap:12px;align-items:center;">' +

          '<div style="flex:1 1 200px;position:relative;">' +
            '<div style="position:absolute;left:10px;top:50%;transform:translateY(-50%);">' + _svgSearch(16) + '</div>' +
            '<input type="text" id="filter-search" placeholder="Rechercher..." style="width:100%;padding:10px 10px 10px 34px;border:1px solid #ddd;border-radius:6px;font-size:13px;box-sizing:border-box;"/>' +
          '</div>' +

          '<select id="filter-status" style="padding:10px;border:1px solid #ddd;border-radius:6px;font-size:13px;background:#fff;min-width:130px;">' +
            '<option value="">Tous les statuts</option>' +
            '<option value="brouillon">Brouillon</option>' +
            '<option value="envoye">Envoyé</option>' +
            '<option value="approuve">Approuvé</option>' +
            '<option value="facture">Facturé</option>' +
          '</select>' +

          '<select id="filter-period" style="padding:10px;border:1px solid #ddd;border-radius:6px;font-size:13px;background:#fff;min-width:130px;">' +
            '<option value="">Tout</option>' +
            '<option value="today">Aujourd\'hui</option>' +
            '<option value="week">Cette semaine</option>' +
            '<option value="month">Ce mois</option>' +
          '</select>' +

          '<select id="filter-type" style="padding:10px;border:1px solid #ddd;border-radius:6px;font-size:13px;background:#fff;min-width:160px;">' +
            typeFilterOpts +
          '</select>' +

          '<button type="button" id="btn-filter-reset" style="background:#eee;color:#555;border:none;border-radius:6px;padding:10px 16px;font-size:13px;font-weight:600;cursor:pointer;">Réinitialiser</button>' +

        '</div>' +

        /* Tableau */
        '<div id="table-container" style="background:#fff;border-radius:10px;padding:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);overflow-x:auto;">' +
          '<!-- Table rendered by Dashboard.init() -->' +
        '</div>' +

      '</div>' +
    '</div>';
  }

  /**
   * Modal de détail d'une intervention (utilisé dans le dashboard secrétaire).
   * Affiche les informations en onglets : Informations, Pièces, Photos, Signature.
   * @param {Object} intervention — Objet intervention complet
   * @returns {string} HTML complet de la modal
   */
  function interventionDetailModal(intervention) {
    var iv = intervention || {};
    var client = iv.client || {};
    var equip = iv.equipement || {};
    var pieces = iv.pieces || [];
    var photos = iv.photos || [];
    var signatureData = iv.signature || null;

    /* Calculs */
    var totalPiecesHT = 0;
    for (var pi = 0; pi < pieces.length; pi++) {
      totalPiecesHT += (parseFloat(pieces[pi].quantite) || 0) * (parseFloat(pieces[pi].prixUnitaireHT) || 0);
    }
    var heuresMO = iv.heuresMO || 0;
    var tauxHoraire = iv.tauxHoraire || INERCIYA_CONFIG.tauxHoraire;
    var totalMO = heuresMO * tauxHoraire;
    var totalHT = totalPiecesHT + totalMO;
    var totalTVA = totalHT * INERCIYA_CONFIG.tauxTVA;
    var totalTTC = totalHT + totalTVA;

    /* Lignes de pièces (readonly) */
    var piecesRowsHtml = '';
    for (var p = 0; p < pieces.length; p++) {
      var pc = pieces[p];
      var montant = (parseFloat(pc.quantite) || 0) * (parseFloat(pc.prixUnitaireHT) || 0);
      piecesRowsHtml += '<tr>' +
        '<td style="padding:8px;border-bottom:1px solid #eee;">' + _esc(pc.designation) + '</td>' +
        '<td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">' + _esc(pc.quantite) + '</td>' +
        '<td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">' + _formatEuro(pc.prixUnitaireHT) + '</td>' +
        '<td style="padding:8px;border-bottom:1px solid #eee;text-align:right;font-weight:600;">' + _formatEuro(montant) + '</td>' +
      '</tr>';
    }
    /* Ligne MO */
    piecesRowsHtml += '<tr style="background:#f8f9fa;">' +
      '<td style="padding:8px;font-weight:600;" colspan="2">Main-d\'oeuvre (' + _esc(heuresMO) + 'h x ' + _formatEuro(tauxHoraire) + '/h)</td>' +
      '<td style="padding:8px;"></td>' +
      '<td style="padding:8px;text-align:right;font-weight:600;">' + _formatEuro(totalMO) + '</td>' +
    '</tr>';

    /* Grille photos */
    var photosGrid = '';
    if (photos.length > 0) {
      photosGrid = '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;">';
      for (var ph = 0; ph < photos.length; ph++) {
        var labelMap = { avant: 'Avant', apres: 'Après', detail: 'Détail', general: 'Général' };
        var lbl = labelMap[photos[ph].label] || 'Photo';
        photosGrid += '<div class="modal-photo-item" data-index="' + ph + '" style="position:relative;border-radius:8px;overflow:hidden;cursor:pointer;aspect-ratio:4/3;">' +
          '<img src="' + _esc(photos[ph].dataUrl || photos[ph].src || '') + '" alt="' + _esc(lbl) + '" style="width:100%;height:100%;object-fit:cover;"/>' +
          '<div style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,0.5);color:#fff;padding:4px 8px;font-size:12px;text-align:center;">' + _esc(lbl) + '</div>' +
        '</div>';
      }
      photosGrid += '</div>';
    } else {
      photosGrid = '<p style="color:#999;text-align:center;padding:20px;">Aucune photo enregistrée</p>';
    }

    /* Signature */
    var signatureHtml = '';
    if (signatureData) {
      signatureHtml = '<div style="text-align:center;padding:20px;">' +
        '<img src="' + _esc(signatureData) + '" alt="Signature client" style="max-width:400px;border:1px solid #ddd;border-radius:8px;"/>' +
      '</div>';
    } else {
      signatureHtml = '<p style="color:#999;text-align:center;padding:20px;">Aucune signature enregistrée</p>';
    }

    /* Date formatée */
    var dateStr = iv.date ? new Date(iv.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A';

    /* Boutons d'action */
    var actionButtons = '';
    if (iv.status === 'envoye') {
      actionButtons += '<button type="button" class="btn-modal-approuver" data-id="' + _esc(iv.id) + '" style="background:#2E7D32;color:#fff;border:none;border-radius:6px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer;">Approuver</button>';
    }
    actionButtons += '<button type="button" class="btn-modal-bon" data-id="' + _esc(iv.id) + '" style="background:#1565C0;color:#fff;border:none;border-radius:6px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer;">Bon PDF</button>';
    actionButtons += '<button type="button" class="btn-modal-devis" data-id="' + _esc(iv.id) + '" style="background:#0277BD;color:#fff;border:none;border-radius:6px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer;">Devis PDF</button>';
    actionButtons += '<button type="button" class="btn-modal-facture" data-id="' + _esc(iv.id) + '" style="background:#FF6F00;color:#fff;border:none;border-radius:6px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer;">Facture PDF</button>';
    actionButtons += '<button type="button" class="btn-modal-close" style="background:#eee;color:#555;border:none;border-radius:6px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer;">Fermer</button>';

    return '<div id="modal-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;">' +
      '<div id="modal-detail" style="background:#fff;border-radius:12px;width:100%;max-width:800px;max-height:90vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 8px 32px rgba(0,0,0,0.2);font-family:\'Inter\',sans-serif;">' +

        /* Entête modal */
        '<div style="background:#1565C0;color:#fff;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;">' +
          '<div>' +
            '<h2 style="margin:0;font-family:\'Syne\',sans-serif;font-size:18px;">Intervention N° ' + _esc(iv.numero) + '</h2>' +
            '<div style="font-size:13px;opacity:0.8;margin-top:2px;">' + _esc(dateStr) + ' &mdash; ' + _statusBadge(iv.statut) + '</div>' +
          '</div>' +
          '<button type="button" class="btn-modal-close" style="background:none;border:none;cursor:pointer;padding:4px;">' + _svgDelete(24, '#fff') + '</button>' +
        '</div>' +

        /* Onglets */
        '<div style="display:flex;border-bottom:2px solid #E3F2FD;background:#f8f9fa;">' +
          '<button type="button" class="modal-tab active" data-tab="info" style="flex:1;padding:12px;border:none;background:none;font-size:13px;font-weight:600;cursor:pointer;border-bottom:3px solid #1565C0;color:#1565C0;">Informations</button>' +
          '<button type="button" class="modal-tab" data-tab="pieces" style="flex:1;padding:12px;border:none;background:none;font-size:13px;font-weight:600;cursor:pointer;color:#777;">Pièces et calculs</button>' +
          '<button type="button" class="modal-tab" data-tab="photos" style="flex:1;padding:12px;border:none;background:none;font-size:13px;font-weight:600;cursor:pointer;color:#777;">Photos</button>' +
          '<button type="button" class="modal-tab" data-tab="signature" style="flex:1;padding:12px;border:none;background:none;font-size:13px;font-weight:600;cursor:pointer;color:#777;">Signature</button>' +
        '</div>' +

        /* Contenu onglets */
        '<div style="flex:1;overflow-y:auto;padding:20px;">' +

          /* Onglet Informations */
          '<div class="modal-tab-content" data-tab="info">' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">' +

              /* Intervention */
              '<div style="grid-column:1/-1;">' +
                '<h3 style="font-size:15px;color:#1565C0;margin:0 0 12px 0;padding-bottom:6px;border-bottom:1px solid #E3F2FD;">Intervention</h3>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;">' +
                  '<div><span style="color:#999;">Type :</span> ' + _esc(_typeLabel(iv.type)) + '</div>' +
                  '<div><span style="color:#999;">Technicien :</span> ' + _esc(iv.technicien) + '</div>' +
                  '<div><span style="color:#999;">Date :</span> ' + _esc(dateStr) + '</div>' +
                  '<div><span style="color:#999;">Statut :</span> ' + _statusBadge(iv.statut) + '</div>' +
                '</div>' +
              '</div>' +

              /* Client */
              '<div>' +
                '<h3 style="font-size:15px;color:#1565C0;margin:0 0 12px 0;padding-bottom:6px;border-bottom:1px solid #E3F2FD;">Client</h3>' +
                '<div style="font-size:13px;line-height:1.8;">' +
                  '<div><strong>' + _esc(client.nom) + '</strong></div>' +
                  '<div>' + _esc(client.adresse) + '</div>' +
                  '<div>' + _esc(client.codePostal) + ' ' + _esc(client.ville) + '</div>' +
                  '<div>' + _esc(client.telephone) + '</div>' +
                  '<div>' + _esc(client.email) + '</div>' +
                '</div>' +
              '</div>' +

              /* Équipement */
              '<div>' +
                '<h3 style="font-size:15px;color:#1565C0;margin:0 0 12px 0;padding-bottom:6px;border-bottom:1px solid #E3F2FD;">Équipement</h3>' +
                '<div style="font-size:13px;line-height:1.8;">' +
                  '<div><span style="color:#999;">Type :</span> ' + _esc(equip.type) + '</div>' +
                  '<div><span style="color:#999;">Marque :</span> ' + _esc(equip.marque) + '</div>' +
                  '<div><span style="color:#999;">Modèle :</span> ' + _esc(equip.modele) + '</div>' +
                  '<div><span style="color:#999;">N° série :</span> ' + _esc(equip.numeroSerie) + '</div>' +
                '</div>' +
              '</div>' +

              /* Constat */
              '<div style="grid-column:1/-1;">' +
                '<h3 style="font-size:15px;color:#1565C0;margin:0 0 12px 0;padding-bottom:6px;border-bottom:1px solid #E3F2FD;">Constat</h3>' +
                '<p style="font-size:13px;white-space:pre-wrap;margin:0;color:#333;">' + _esc(iv.constat) + '</p>' +
              '</div>' +

              /* Travaux effectués */
              '<div style="grid-column:1/-1;">' +
                '<h3 style="font-size:15px;color:#1565C0;margin:0 0 12px 0;padding-bottom:6px;border-bottom:1px solid #E3F2FD;">Travaux effectués</h3>' +
                '<p style="font-size:13px;white-space:pre-wrap;margin:0;color:#333;">' + _esc(iv.travauxEffectues) + '</p>' +
              '</div>' +

              /* Travaux à prévoir */
              (iv.travauxPrevoir ? '<div style="grid-column:1/-1;border-left:4px solid #FF6F00;padding-left:12px;">' +
                '<h3 style="font-size:15px;color:#FF6F00;margin:0 0 12px 0;padding-bottom:6px;border-bottom:1px solid #FFF3E0;">Travaux à prévoir</h3>' +
                '<p style="font-size:13px;white-space:pre-wrap;margin:0;color:#333;">' + _esc(iv.travauxPrevoir) + '</p>' +
              '</div>' : '') +

            '</div>' +
          '</div>' +

          /* Onglet Pièces */
          '<div class="modal-tab-content" data-tab="pieces" style="display:none;">' +
            '<table style="width:100%;border-collapse:collapse;font-size:13px;">' +
              '<thead>' +
                '<tr style="background:#E3F2FD;">' +
                  '<th style="padding:10px;text-align:left;">Désignation</th>' +
                  '<th style="padding:10px;text-align:center;width:60px;">Qté</th>' +
                  '<th style="padding:10px;text-align:right;width:100px;">Prix unit. HT</th>' +
                  '<th style="padding:10px;text-align:right;width:100px;">Montant HT</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' + piecesRowsHtml + '</tbody>' +
            '</table>' +
            '<div style="margin-top:16px;background:#f8f9fa;border-radius:8px;padding:16px;max-width:300px;margin-left:auto;">' +
              '<div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:13px;"><span>Total pièces HT</span><span style="font-weight:600;">' + _formatEuro(totalPiecesHT) + '</span></div>' +
              '<div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:13px;"><span>Total MO HT</span><span style="font-weight:600;">' + _formatEuro(totalMO) + '</span></div>' +
              '<div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:13px;border-top:1px solid #ddd;padding-top:6px;"><span style="font-weight:600;">Total HT</span><span style="font-weight:700;">' + _formatEuro(totalHT) + '</span></div>' +
              '<div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:13px;"><span>TVA (' + (INERCIYA_CONFIG.tauxTVA * 100) + '%)</span><span>' + _formatEuro(totalTVA) + '</span></div>' +
              '<div style="display:flex;justify-content:space-between;border-top:2px solid #1565C0;padding-top:8px;margin-top:4px;"><span style="font-weight:700;color:#1565C0;">Total TTC</span><span style="font-weight:700;color:#1565C0;">' + _formatEuro(totalTTC) + '</span></div>' +
            '</div>' +
          '</div>' +

          /* Onglet Photos */
          '<div class="modal-tab-content" data-tab="photos" style="display:none;">' +
            photosGrid +
          '</div>' +

          /* Onglet Signature */
          '<div class="modal-tab-content" data-tab="signature" style="display:none;">' +
            signatureHtml +
          '</div>' +

        '</div>' +

        /* Actions en bas */
        '<div style="padding:16px 20px;border-top:1px solid #eee;display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;">' +
          actionButtons +
        '</div>' +

      '</div>' +
    '</div>';
  }

  /* ──────────────────────────────────────────────
   *  FORMULAIRE SECRÉTAIRE — Édition rapport
   * ────────────────────────────────────────────── */

  /**
   * Formulaire d'édition d'une intervention pour la secrétaire.
   * Reprend les mêmes champs que le technicien mais avec un contexte secrétaire.
   * @param {Object} intervention — Intervention existante
   * @returns {string} HTML complet du formulaire
   */
  function secretaireEditForm(intervention) {
    var iv = intervention || {};
    var client = iv.client || {};
    var equip = iv.equipement || {};
    var pieces = iv.pieces || [];
    var typeOpts = _typeOptions(iv.type || iv.typeIntervention);

    var piecesRows = '';
    for (var p = 0; p < pieces.length; p++) {
      var pc = pieces[p];
      var montant = (parseFloat(pc.quantite) || 0) * (parseFloat(pc.prixUnitaireHT) || 0);
      piecesRows += '<tr data-piece-index="' + p + '">' +
        '<td style="padding:8px;"><input type="text" class="piece-designation" value="' + _esc(pc.designation) + '" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:4px;"/></td>' +
        '<td style="padding:8px;"><input type="number" class="piece-qte" value="' + _esc(pc.quantite) + '" min="0" step="1" style="width:70px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:center;"/></td>' +
        '<td style="padding:8px;"><input type="number" class="piece-prix" value="' + _esc(pc.prixUnitaireHT) + '" min="0" step="0.01" style="width:90px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:right;"/></td>' +
        '<td style="padding:8px;text-align:right;font-weight:600;" class="piece-montant">' + _formatEuro(montant) + '</td>' +
        '<td style="padding:8px;text-align:center;"><button type="button" class="btn-delete-piece" data-index="' + p + '" style="background:none;border:none;cursor:pointer;" aria-label="Supprimer">' + _svgDelete(20) + '</button></td>' +
      '</tr>';
    }

    var totalPiecesHT = 0;
    for (var pi = 0; pi < pieces.length; pi++) {
      totalPiecesHT += (parseFloat(pieces[pi].quantite) || 0) * (parseFloat(pieces[pi].prixUnitaireHT) || 0);
    }
    var heuresMO = iv.heuresMainOeuvre || iv.heuresMO || 0;
    var tauxHoraire = iv.tauxHoraire || INERCIYA_CONFIG.tauxHoraire;
    var totalMO = heuresMO * tauxHoraire;
    var totalHT = totalPiecesHT + totalMO;
    var totalTVA = totalHT * INERCIYA_CONFIG.tauxTVA;
    var totalTTC = totalHT + totalTVA;

    return '<div id="page-secretaire-edit">' +
      _navbar('Modifier Intervention — Secrétaire', false) +
      '<div style="max-width:900px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

      /* Retour dashboard */
      '<div style="margin-bottom:16px;">' +
        '<button type="button" id="btn-back-dashboard" style="background:none;border:none;color:#1565C0;font-weight:600;cursor:pointer;font-size:14px;" onclick="App.navigateTo(\'#/secretaire/dashboard\')">&larr; Retour au tableau de bord</button>' +
      '</div>' +

      /* Statut */
      '<div style="margin-bottom:16px;display:flex;align-items:center;gap:12px;">' +
        '<span style="font-weight:600;color:#555;">Statut :</span>' + _statusBadge(iv.statut) +
        '<input type="hidden" id="field-intervention-id" value="' + _esc(iv.id) + '"/>' +
      '</div>' +

      /* Section 1 : Infos intervention */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#FF6F00;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #FFF3E0;">1. Informations intervention</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">N° Intervention</label>' +
            '<input type="text" id="field-numero" value="' + _esc(iv.numero) + '" readonly style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;background:#f5f5f5;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Date et heure</label>' +
            '<input type="datetime-local" id="field-date" value="' + _esc(iv.date ? _toDatetimeLocal(iv.date) : '') + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Type</label>' +
            '<select id="field-type" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;background:#fff;">' + typeOpts + '</select></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Technicien</label>' +
            '<input type="text" id="field-technicien" value="' + _esc(iv.technicienNom || iv.technicien || '') + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
        '</div>' +
      '</section>' +

      /* Section 2 : Client */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#FF6F00;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #FFF3E0;">2. Informations client</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div style="grid-column:1/-1;"><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Nom</label>' +
            '<input type="text" id="field-client-nom" value="' + _esc(client.nom) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div style="grid-column:1/-1;"><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Adresse</label>' +
            '<input type="text" id="field-client-adresse" value="' + _esc(client.adresse) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Code postal</label>' +
            '<input type="text" id="field-client-cp" value="' + _esc(client.codePostal) + '" maxlength="5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Ville</label>' +
            '<input type="text" id="field-client-ville" value="' + _esc(client.ville) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Téléphone</label>' +
            '<input type="tel" id="field-client-telephone" value="' + _esc(client.telephone) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Email</label>' +
            '<input type="email" id="field-client-email" value="' + _esc(client.email) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
        '</div>' +
      '</section>' +

      /* Section 3 : Équipement */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#FF6F00;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #FFF3E0;">3. Équipement</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Type</label>' +
            '<input type="text" id="field-equip-type" value="' + _esc(equip.type) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Marque</label>' +
            '<input type="text" id="field-equip-marque" value="' + _esc(equip.marque) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Modèle</label>' +
            '<input type="text" id="field-equip-modele" value="' + _esc(equip.modele) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">N° série</label>' +
            '<input type="text" id="field-equip-serie" value="' + _esc(equip.numeroSerie) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
        '</div>' +
      '</section>' +

      /* Section 4 : Constat et travaux */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#FF6F00;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #FFF3E0;">4. Constat et travaux</h2>' +
        '<div style="margin-bottom:16px;"><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Constat</label>' +
          '<textarea id="field-constat" rows="4" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;resize:vertical;font-family:inherit;box-sizing:border-box;">' + _esc(iv.constat) + '</textarea></div>' +
        '<div style="margin-bottom:16px;"><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Travaux effectués</label>' +
          '<textarea id="field-travaux-effectues" rows="4" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;resize:vertical;font-family:inherit;box-sizing:border-box;">' + _esc(iv.travauxEffectues) + '</textarea></div>' +
        '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Travaux à prévoir</label>' +
          '<textarea id="field-travaux-prevoir" rows="3" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;resize:vertical;font-family:inherit;box-sizing:border-box;">' + _esc(iv.travauxPrevoir || iv.travauxAPrevoir || '') + '</textarea></div>' +
      '</section>' +

      /* Section 5 : Pièces */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#FF6F00;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #FFF3E0;">5. Pièces et matériaux</h2>' +
        '<div style="overflow-x:auto;">' +
          '<table id="table-pieces" style="width:100%;border-collapse:collapse;font-size:14px;">' +
            '<thead><tr style="background:#FFF3E0;">' +
              '<th style="padding:10px;text-align:left;font-weight:600;">Désignation</th>' +
              '<th style="padding:10px;text-align:center;font-weight:600;width:80px;">Qté</th>' +
              '<th style="padding:10px;text-align:right;font-weight:600;width:110px;">Prix unit. HT</th>' +
              '<th style="padding:10px;text-align:right;font-weight:600;width:110px;">Montant HT</th>' +
              '<th style="padding:10px;width:50px;"></th>' +
            '</tr></thead>' +
            '<tbody id="pieces-body">' + piecesRows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<button type="button" id="btn-ajouter-piece" style="margin-top:12px;display:inline-flex;align-items:center;gap:6px;background:none;border:2px dashed #FF6F00;border-radius:6px;padding:10px 18px;color:#FF6F00;font-weight:600;font-size:14px;cursor:pointer;">' +
          _svgPlus(16) + ' Ajouter une pièce</button>' +

        '<div style="margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:400px;">' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Heures MO</label>' +
            '<input type="number" id="field-heures-mo" value="' + _esc(heuresMO) + '" min="0" step="0.5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;text-align:center;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Taux horaire (€)</label>' +
            '<input type="number" id="field-taux-horaire" value="' + _esc(tauxHoraire) + '" min="0" step="0.5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;text-align:center;"/></div>' +
        '</div>' +

        '<div id="calculs-block" style="margin-top:20px;background:#f8f9fa;border-radius:8px;padding:16px;max-width:350px;margin-left:auto;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">Total pièces HT</span><span id="total-pieces-ht" style="font-weight:600;">' + _formatEuro(totalPiecesHT) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">Total MO HT</span><span id="total-mo-ht" style="font-weight:600;">' + _formatEuro(totalMO) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;border-top:1px solid #ddd;padding-top:6px;"><span style="font-weight:600;">Total HT</span><span id="total-ht" style="font-weight:700;">' + _formatEuro(totalHT) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">TVA (' + (INERCIYA_CONFIG.tauxTVA * 100) + '%)</span><span id="total-tva">' + _formatEuro(totalTVA) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;border-top:2px solid #FF6F00;padding-top:8px;margin-top:4px;"><span style="font-weight:700;font-size:16px;color:#FF6F00;">Total TTC</span><span id="total-ttc" style="font-weight:700;font-size:16px;color:#FF6F00;">' + _formatEuro(totalTTC) + '</span></div>' +
        '</div>' +
      '</section>' +

      /* Actions */
      '<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:20px 0 40px 0;">' +
        '<button type="button" id="btn-sec-save" style="background:#FF6F00;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Sauvegarder les modifications</button>' +
        '<button type="button" id="btn-sec-pdf" style="background:#1565C0;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Générer PDF Rapport</button>' +
        '<button type="button" id="btn-sec-devis" style="background:#2E7D32;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Créer un devis</button>' +
        '<button type="button" id="btn-sec-facture" style="background:#78909C;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Créer une facture</button>' +
      '</div>' +

      '</div></div>';
  }

  /* ──────────────────────────────────────────────
   *  FORMULAIRE DEVIS — Pré-rempli depuis intervention
   * ────────────────────────────────────────────── */

  /**
   * Formulaire de devis pré-rempli depuis une intervention.
   * @param {Object} intervention — Intervention source
   * @returns {string} HTML complet du formulaire devis
   */
  function devisForm(intervention, existingDevis) {
    var iv = intervention || {};
    var client = iv.client || {};
    var devisData = existingDevis || {};

    /* Si devis existant, utiliser ses pieces et donnees, sinon pre-remplir depuis intervention */
    var pieces = devisData.pieces || iv.pieces || [];
    var heuresMO = devisData.heuresMainOeuvre !== undefined ? devisData.heuresMainOeuvre : (iv.heuresMainOeuvre || iv.heuresMO || 0);
    var tauxHoraire = devisData.tauxHoraire || iv.tauxHoraire || INERCIYA_CONFIG.tauxHoraire;

    var devisNum = devisData.numero || iv.devisNumero || Storage.getNextNumber('devis');
    var today = devisData.date ? new Date(devisData.date) : new Date();
    var validite = devisData.dateValidite ? new Date(devisData.dateValidite) : new Date(today);
    if (!devisData.dateValidite) {
      validite.setDate(validite.getDate() + INERCIYA_CONFIG.validiteDevisJours);
    }
    var formatDate = function(d) {
      var pad = function(n) { return n < 10 ? '0' + n : '' + n; };
      return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
    };

    var piecesRows = '';
    for (var p = 0; p < pieces.length; p++) {
      var pc = pieces[p];
      var montant = (parseFloat(pc.quantite) || 0) * (parseFloat(pc.prixUnitaireHT) || 0);
      piecesRows += '<tr data-piece-index="' + p + '">' +
        '<td style="padding:8px;"><input type="text" class="piece-designation" value="' + _esc(pc.designation) + '" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:4px;"/></td>' +
        '<td style="padding:8px;"><input type="number" class="piece-qte" value="' + _esc(pc.quantite) + '" min="0" step="1" style="width:70px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:center;"/></td>' +
        '<td style="padding:8px;"><input type="number" class="piece-prix" value="' + _esc(pc.prixUnitaireHT) + '" min="0" step="0.01" style="width:90px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:right;"/></td>' +
        '<td style="padding:8px;text-align:right;font-weight:600;" class="piece-montant">' + _formatEuro(montant) + '</td>' +
        '<td style="padding:8px;text-align:center;"><button type="button" class="btn-delete-piece" data-index="' + p + '" style="background:none;border:none;cursor:pointer;" aria-label="Supprimer">' + _svgDelete(20) + '</button></td>' +
      '</tr>';
    }

    var totalPiecesHT = 0;
    for (var pi = 0; pi < pieces.length; pi++) {
      totalPiecesHT += (parseFloat(pieces[pi].quantite) || 0) * (parseFloat(pieces[pi].prixUnitaireHT) || 0);
    }
    var totalMO = heuresMO * tauxHoraire;
    var totalHT = totalPiecesHT + totalMO;
    var totalTVA = totalHT * INERCIYA_CONFIG.tauxTVA;
    var totalTTC = totalHT + totalTVA;

    /* Donnees client : devis existant ou intervention */
    var clientData = devisData.client || client;
    var description = devisData.description !== undefined ? devisData.description : (iv.constat || iv.travauxEffectues || '');
    var conditions = devisData.conditions !== undefined ? devisData.conditions : INERCIYA_CONFIG.conditionsPaiement;

    return '<div id="page-devis-form">' +
      _navbar('Devis — ' + _esc(devisNum), false) +
      '<div style="max-width:900px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

      '<div style="margin-bottom:16px;">' +
        '<button type="button" id="btn-back-dashboard" style="background:none;border:none;color:#1565C0;font-weight:600;cursor:pointer;font-size:14px;" onclick="App.navigateTo(\'#/secretaire/dashboard\')">&larr; Retour au tableau de bord</button>' +
      '</div>' +

      /* En-tête devis */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#2E7D32;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E8F5E9;">Informations du devis</h2>' +
        '<input type="hidden" id="field-intervention-id" value="' + _esc(iv.id) + '"/>' +
        '<input type="hidden" id="field-devis-id" value="' + _esc(devisData.id || '') + '"/>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">N° Devis</label>' +
            '<input type="text" id="field-devis-numero" value="' + _esc(devisNum) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Date</label>' +
            '<input type="text" id="field-devis-date" value="' + formatDate(today) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Validité jusqu\'au</label>' +
            '<input type="text" id="field-devis-validite" value="' + formatDate(validite) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Réf. Intervention</label>' +
            '<input type="text" id="field-devis-ref" value="' + _esc(iv.numero) + '" readonly style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;background:#f5f5f5;"/></div>' +
        '</div>' +
      '</section>' +

      /* Client (pré-rempli) */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#2E7D32;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E8F5E9;">Client</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div style="grid-column:1/-1;"><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Nom</label>' +
            '<input type="text" id="field-client-nom" value="' + _esc(clientData.nom) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div style="grid-column:1/-1;"><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Adresse</label>' +
            '<input type="text" id="field-client-adresse" value="' + _esc(clientData.adresse) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Code postal</label>' +
            '<input type="text" id="field-client-cp" value="' + _esc(clientData.codePostal) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Ville</label>' +
            '<input type="text" id="field-client-ville" value="' + _esc(clientData.ville) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Email</label>' +
            '<input type="email" id="field-client-email" value="' + _esc(clientData.email) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Téléphone</label>' +
            '<input type="tel" id="field-client-telephone" value="' + _esc(clientData.telephone) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
        '</div>' +
      '</section>' +

      /* Description des travaux (pré-rempli depuis constat) */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#2E7D32;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E8F5E9;">Description des travaux</h2>' +
        '<textarea id="field-devis-description" rows="4" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;resize:vertical;font-family:inherit;box-sizing:border-box;">' + _esc(description) + '</textarea>' +
      '</section>' +

      /* Pièces et chiffrage */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#2E7D32;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E8F5E9;">Chiffrage</h2>' +
        '<div style="overflow-x:auto;">' +
          '<table id="table-pieces" style="width:100%;border-collapse:collapse;font-size:14px;">' +
            '<thead><tr style="background:#E8F5E9;">' +
              '<th style="padding:10px;text-align:left;font-weight:600;">Désignation</th>' +
              '<th style="padding:10px;text-align:center;font-weight:600;width:80px;">Qté</th>' +
              '<th style="padding:10px;text-align:right;font-weight:600;width:110px;">Prix unit. HT</th>' +
              '<th style="padding:10px;text-align:right;font-weight:600;width:110px;">Montant HT</th>' +
              '<th style="padding:10px;width:50px;"></th>' +
            '</tr></thead>' +
            '<tbody id="pieces-body">' + piecesRows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<button type="button" id="btn-ajouter-piece" style="margin-top:12px;display:inline-flex;align-items:center;gap:6px;background:none;border:2px dashed #2E7D32;border-radius:6px;padding:10px 18px;color:#2E7D32;font-weight:600;font-size:14px;cursor:pointer;">' +
          _svgPlus(16) + ' Ajouter une ligne</button>' +

        '<div style="margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:400px;">' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Heures MO</label>' +
            '<input type="number" id="field-heures-mo" value="' + _esc(heuresMO) + '" min="0" step="0.5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;text-align:center;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Taux horaire (€)</label>' +
            '<input type="number" id="field-taux-horaire" value="' + _esc(tauxHoraire) + '" min="0" step="0.5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;text-align:center;"/></div>' +
        '</div>' +

        '<div id="calculs-block" style="margin-top:20px;background:#f8f9fa;border-radius:8px;padding:16px;max-width:350px;margin-left:auto;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">Total pièces HT</span><span id="total-pieces-ht" style="font-weight:600;">' + _formatEuro(totalPiecesHT) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">Total MO HT</span><span id="total-mo-ht" style="font-weight:600;">' + _formatEuro(totalMO) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;border-top:1px solid #ddd;padding-top:6px;"><span style="font-weight:600;">Total HT</span><span id="total-ht" style="font-weight:700;">' + _formatEuro(totalHT) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">TVA (' + (INERCIYA_CONFIG.tauxTVA * 100) + '%)</span><span id="total-tva">' + _formatEuro(totalTVA) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;border-top:2px solid #2E7D32;padding-top:8px;margin-top:4px;"><span style="font-weight:700;font-size:16px;color:#2E7D32;">Total TTC</span><span id="total-ttc" style="font-weight:700;font-size:16px;color:#2E7D32;">' + _formatEuro(totalTTC) + '</span></div>' +
        '</div>' +
      '</section>' +

      /* Conditions */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#2E7D32;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #E8F5E9;">Conditions</h2>' +
        '<textarea id="field-devis-conditions" rows="3" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;resize:vertical;font-family:inherit;box-sizing:border-box;">' + _esc(conditions) + '</textarea>' +
      '</section>' +

      /* Actions */
      '<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:20px 0 40px 0;">' +
        '<button type="button" id="btn-devis-save" style="background:#FF6F00;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Sauvegarder le devis</button>' +
        '<button type="button" id="btn-devis-pdf" style="background:#2E7D32;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Générer PDF Devis</button>' +
        '<button type="button" id="btn-devis-email" style="background:#1565C0;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Envoyer par email</button>' +
      '</div>' +

      '</div></div>';
  }

  /* ──────────────────────────────────────────────
   *  FORMULAIRE FACTURE — Pré-rempli depuis intervention
   * ────────────────────────────────────────────── */

  /**
   * Formulaire de facture pré-rempli depuis une intervention.
   * @param {Object} intervention — Intervention source
   * @returns {string} HTML complet du formulaire facture
   */
  function factureForm(intervention, existingFacture) {
    var iv = intervention || {};
    var client = iv.client || {};
    var factureData = existingFacture || {};

    var pieces = factureData.pieces || iv.pieces || [];
    var heuresMO = factureData.heuresMainOeuvre !== undefined ? factureData.heuresMainOeuvre : (iv.heuresMainOeuvre || iv.heuresMO || 0);
    var tauxHoraire = factureData.tauxHoraire || iv.tauxHoraire || INERCIYA_CONFIG.tauxHoraire;
    var clientData = factureData.client || client;
    var conditionsPaiement = factureData.conditions !== undefined ? factureData.conditions : INERCIYA_CONFIG.conditionsPaiement;

    var factureNum = factureData.numero || iv.factureNumero || Storage.getNextNumber('facture');
    var today = factureData.date ? new Date(factureData.date) : new Date();
    var formatDate = function(d) {
      var pad = function(n) { return n < 10 ? '0' + n : '' + n; };
      return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
    };

    var piecesRows = '';
    for (var p = 0; p < pieces.length; p++) {
      var pc = pieces[p];
      var montant = (parseFloat(pc.quantite) || 0) * (parseFloat(pc.prixUnitaireHT) || 0);
      piecesRows += '<tr data-piece-index="' + p + '">' +
        '<td style="padding:8px;"><input type="text" class="piece-designation" value="' + _esc(pc.designation) + '" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:4px;"/></td>' +
        '<td style="padding:8px;"><input type="number" class="piece-qte" value="' + _esc(pc.quantite) + '" min="0" step="1" style="width:70px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:center;"/></td>' +
        '<td style="padding:8px;"><input type="number" class="piece-prix" value="' + _esc(pc.prixUnitaireHT) + '" min="0" step="0.01" style="width:90px;padding:6px;border:1px solid #ddd;border-radius:4px;text-align:right;"/></td>' +
        '<td style="padding:8px;text-align:right;font-weight:600;" class="piece-montant">' + _formatEuro(montant) + '</td>' +
        '<td style="padding:8px;text-align:center;"><button type="button" class="btn-delete-piece" data-index="' + p + '" style="background:none;border:none;cursor:pointer;" aria-label="Supprimer">' + _svgDelete(20) + '</button></td>' +
      '</tr>';
    }

    var totalPiecesHT = 0;
    for (var pi = 0; pi < pieces.length; pi++) {
      totalPiecesHT += (parseFloat(pieces[pi].quantite) || 0) * (parseFloat(pieces[pi].prixUnitaireHT) || 0);
    }
    var totalMO = heuresMO * tauxHoraire;
    var totalHT = totalPiecesHT + totalMO;
    var totalTVA = totalHT * INERCIYA_CONFIG.tauxTVA;
    var totalTTC = totalHT + totalTVA;

    return '<div id="page-facture-form">' +
      _navbar('Facture — ' + _esc(factureNum), false) +
      '<div style="max-width:900px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

      '<div style="margin-bottom:16px;">' +
        '<button type="button" id="btn-back-dashboard" style="background:none;border:none;color:#1565C0;font-weight:600;cursor:pointer;font-size:14px;" onclick="App.navigateTo(\'#/secretaire/dashboard\')">&larr; Retour au tableau de bord</button>' +
      '</div>' +

      /* En-tête facture */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#e65100;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #FFF3E0;">Informations de la facture</h2>' +
        '<input type="hidden" id="field-intervention-id" value="' + _esc(iv.id) + '"/>' +
        '<input type="hidden" id="field-facture-id" value="' + _esc(factureData.id || '') + '"/>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">N° Facture</label>' +
            '<input type="text" id="field-facture-numero" value="' + _esc(factureNum) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Date</label>' +
            '<input type="text" id="field-facture-date" value="' + formatDate(today) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Réf. Intervention</label>' +
            '<input type="text" id="field-facture-ref" value="' + _esc(iv.numero) + '" readonly style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;background:#f5f5f5;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Conditions de paiement</label>' +
            '<input type="text" id="field-facture-conditions" value="' + _esc(conditionsPaiement) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
        '</div>' +
      '</section>' +

      /* Client */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#e65100;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #FFF3E0;">Client</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">' +
          '<div style="grid-column:1/-1;"><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Nom</label>' +
            '<input type="text" id="field-client-nom" value="' + _esc(clientData.nom) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div style="grid-column:1/-1;"><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Adresse</label>' +
            '<input type="text" id="field-client-adresse" value="' + _esc(clientData.adresse) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Code postal</label>' +
            '<input type="text" id="field-client-cp" value="' + _esc(clientData.codePostal) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Ville</label>' +
            '<input type="text" id="field-client-ville" value="' + _esc(clientData.ville) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Email</label>' +
            '<input type="email" id="field-client-email" value="' + _esc(clientData.email) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Téléphone</label>' +
            '<input type="tel" id="field-client-telephone" value="' + _esc(clientData.telephone) + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;"/></div>' +
        '</div>' +
      '</section>' +

      /* Prestations */
      '<section style="background:#fff;border-radius:10px;padding:24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);">' +
        '<h2 style="font-family:\'Syne\',sans-serif;font-size:18px;color:#e65100;margin:0 0 16px 0;padding-bottom:8px;border-bottom:2px solid #FFF3E0;">Prestations</h2>' +
        '<div style="overflow-x:auto;">' +
          '<table id="table-pieces" style="width:100%;border-collapse:collapse;font-size:14px;">' +
            '<thead><tr style="background:#FFF3E0;">' +
              '<th style="padding:10px;text-align:left;font-weight:600;">Désignation</th>' +
              '<th style="padding:10px;text-align:center;font-weight:600;width:80px;">Qté</th>' +
              '<th style="padding:10px;text-align:right;font-weight:600;width:110px;">Prix unit. HT</th>' +
              '<th style="padding:10px;text-align:right;font-weight:600;width:110px;">Montant HT</th>' +
              '<th style="padding:10px;width:50px;"></th>' +
            '</tr></thead>' +
            '<tbody id="pieces-body">' + piecesRows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<button type="button" id="btn-ajouter-piece" style="margin-top:12px;display:inline-flex;align-items:center;gap:6px;background:none;border:2px dashed #e65100;border-radius:6px;padding:10px 18px;color:#e65100;font-weight:600;font-size:14px;cursor:pointer;">' +
          _svgPlus(16) + ' Ajouter une ligne</button>' +

        '<div style="margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:400px;">' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Heures MO</label>' +
            '<input type="number" id="field-heures-mo" value="' + _esc(heuresMO) + '" min="0" step="0.5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;text-align:center;"/></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:4px;">Taux horaire (€)</label>' +
            '<input type="number" id="field-taux-horaire" value="' + _esc(tauxHoraire) + '" min="0" step="0.5" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;box-sizing:border-box;text-align:center;"/></div>' +
        '</div>' +

        '<div id="calculs-block" style="margin-top:20px;background:#f8f9fa;border-radius:8px;padding:16px;max-width:350px;margin-left:auto;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">Total pièces HT</span><span id="total-pieces-ht" style="font-weight:600;">' + _formatEuro(totalPiecesHT) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">Total MO HT</span><span id="total-mo-ht" style="font-weight:600;">' + _formatEuro(totalMO) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;border-top:1px solid #ddd;padding-top:6px;"><span style="font-weight:600;">Total HT</span><span id="total-ht" style="font-weight:700;">' + _formatEuro(totalHT) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;">TVA (' + (INERCIYA_CONFIG.tauxTVA * 100) + '%)</span><span id="total-tva">' + _formatEuro(totalTVA) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;border-top:2px solid #e65100;padding-top:8px;margin-top:4px;"><span style="font-weight:700;font-size:16px;color:#e65100;">Total TTC</span><span id="total-ttc" style="font-weight:700;font-size:16px;color:#e65100;">' + _formatEuro(totalTTC) + '</span></div>' +
        '</div>' +
      '</section>' +

      /* Actions */
      '<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:20px 0 40px 0;">' +
        '<button type="button" id="btn-facture-save" style="background:#FF6F00;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Sauvegarder la facture</button>' +
        '<button type="button" id="btn-facture-pdf" style="background:#e65100;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Générer PDF Facture</button>' +
        '<button type="button" id="btn-facture-email" style="background:#1565C0;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:15px;font-weight:600;cursor:pointer;">Envoyer par email</button>' +
      '</div>' +

      '</div></div>';
  }

  /* ──────────────────────────────────────────────
   *  PAGES DE LISTE — Devis & Factures
   * ────────────────────────────────────────────── */

  /**
   * Page de liste des devis avec filtres et tableau.
   * @returns {string} HTML
   */
  function devisListPage() {
    return '<div id="page-devis-list">' +
      '<nav style="background:#1565C0;color:#fff;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 2px 8px rgba(0,0,0,0.15);">' +
        '<div style="display:flex;align-items:center;gap:10px;">' +
          '<svg width="28" height="28" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="48" stroke="#fff" stroke-width="3" fill="none"/><path d="M62 28c-5.5 0-10.2 3.4-12.1 8.2L33.5 52.6a8 8 0 1 0 11.3 11.3L61.2 47.5c4.8-1.9 8.2-6.6 8.2-12.1 0-1.4-.2-2.7-.6-4l-5.4 5.4-4.2-4.2 5.4-5.4c-1.3-.4-2.6-.6-4-.6z" fill="#fff"/></svg>' +
          '<span style="font-family:Syne,sans-serif;font-size:18px;font-weight:700;">Tableau de Bord INERCIYA</span>' +
        '</div>' +
        '<button id="btn-logout" style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);color:#fff;border-radius:6px;padding:8px 16px;font-size:13px;cursor:pointer;">Déconnexion</button>' +
      '</nav>' +
      '<div style="max-width:1200px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

        /* Onglets */
        '<div style="display:flex;gap:4px;margin-bottom:20px;border-bottom:2px solid #e0e0e0;">' +
          '<button type="button" onclick="App.navigateTo(\'#/secretaire/dashboard\')" style="background:#f5f5f5;color:#555;border:none;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;border-radius:8px 8px 0 0;">Interventions</button>' +
          '<button type="button" style="background:#2E7D32;color:#fff;border:none;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;border-radius:8px 8px 0 0;">Devis</button>' +
          '<button type="button" onclick="App.navigateTo(\'#/secretaire/factures-list\')" style="background:#f5f5f5;color:#555;border:none;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;border-radius:8px 8px 0 0;">Factures</button>' +
        '</div>' +

        '<div style="background:#fff;border-radius:10px;padding:16px 20px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);display:flex;align-items:center;gap:12px;">' +
          '<input type="text" id="devis-search" placeholder="Rechercher un devis..." style="flex:1;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:13px;"/>' +
        '</div>' +

        '<div style="background:#fff;border-radius:10px;padding:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);overflow-x:auto;">' +
          '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
            '<thead><tr style="background:#E8F5E9;">' +
              '<th style="padding:12px;text-align:left;font-weight:700;color:#2E7D32;">N° DEVIS</th>' +
              '<th style="padding:12px;text-align:left;font-weight:700;color:#2E7D32;">DATE</th>' +
              '<th style="padding:12px;text-align:left;font-weight:700;color:#2E7D32;">CLIENT</th>' +
              '<th style="padding:12px;text-align:left;font-weight:700;color:#2E7D32;">RÉF. INTERV.</th>' +
              '<th style="padding:12px;text-align:right;font-weight:700;color:#2E7D32;">TOTAL TTC</th>' +
              '<th style="padding:12px;text-align:center;font-weight:700;color:#2E7D32;">ACTIONS</th>' +
            '</tr></thead>' +
            '<tbody id="devis-list-body"></tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /**
   * Page de liste des factures.
   * @returns {string} HTML
   */
  function facturesListPage() {
    return '<div id="page-factures-list">' +
      '<nav style="background:#1565C0;color:#fff;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 2px 8px rgba(0,0,0,0.15);">' +
        '<div style="display:flex;align-items:center;gap:10px;">' +
          '<svg width="28" height="28" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="48" stroke="#fff" stroke-width="3" fill="none"/><path d="M62 28c-5.5 0-10.2 3.4-12.1 8.2L33.5 52.6a8 8 0 1 0 11.3 11.3L61.2 47.5c4.8-1.9 8.2-6.6 8.2-12.1 0-1.4-.2-2.7-.6-4l-5.4 5.4-4.2-4.2 5.4-5.4c-1.3-.4-2.6-.6-4-.6z" fill="#fff"/></svg>' +
          '<span style="font-family:Syne,sans-serif;font-size:18px;font-weight:700;">Tableau de Bord INERCIYA</span>' +
        '</div>' +
        '<button id="btn-logout" style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);color:#fff;border-radius:6px;padding:8px 16px;font-size:13px;cursor:pointer;">Déconnexion</button>' +
      '</nav>' +
      '<div style="max-width:1200px;margin:0 auto;padding:20px;font-family:\'Inter\',sans-serif;">' +

        /* Onglets */
        '<div style="display:flex;gap:4px;margin-bottom:20px;border-bottom:2px solid #e0e0e0;">' +
          '<button type="button" onclick="App.navigateTo(\'#/secretaire/dashboard\')" style="background:#f5f5f5;color:#555;border:none;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;border-radius:8px 8px 0 0;">Interventions</button>' +
          '<button type="button" onclick="App.navigateTo(\'#/secretaire/devis-list\')" style="background:#f5f5f5;color:#555;border:none;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;border-radius:8px 8px 0 0;">Devis</button>' +
          '<button type="button" style="background:#e65100;color:#fff;border:none;padding:12px 24px;font-size:14px;font-weight:600;cursor:pointer;border-radius:8px 8px 0 0;">Factures</button>' +
        '</div>' +

        '<div style="background:#fff;border-radius:10px;padding:16px 20px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);display:flex;align-items:center;gap:12px;">' +
          '<input type="text" id="factures-search" placeholder="Rechercher une facture..." style="flex:1;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:13px;"/>' +
        '</div>' +

        '<div style="background:#fff;border-radius:10px;padding:20px;box-shadow:0 1px 6px rgba(0,0,0,0.06);overflow-x:auto;">' +
          '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
            '<thead><tr style="background:#FFF3E0;">' +
              '<th style="padding:12px;text-align:left;font-weight:700;color:#e65100;">N° FACTURE</th>' +
              '<th style="padding:12px;text-align:left;font-weight:700;color:#e65100;">DATE</th>' +
              '<th style="padding:12px;text-align:left;font-weight:700;color:#e65100;">CLIENT</th>' +
              '<th style="padding:12px;text-align:left;font-weight:700;color:#e65100;">RÉF. INTERV.</th>' +
              '<th style="padding:12px;text-align:right;font-weight:700;color:#e65100;">TOTAL TTC</th>' +
              '<th style="padding:12px;text-align:center;font-weight:700;color:#e65100;">ACTIONS</th>' +
            '</tr></thead>' +
            '<tbody id="factures-list-body"></tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ──────────────────────────────────────────────
   *  API PUBLIQUE
   * ────────────────────────────────────────────── */

  return {
    loginPage: loginPage,
    technicienForm: technicienForm,
    photosPage: photosPage,
    signaturePage: signaturePage,
    historiquePage: historiquePage,
    dashboardPage: dashboardPage,
    interventionDetailModal: interventionDetailModal,
    secretaireEditForm: secretaireEditForm,
    devisForm: devisForm,
    factureForm: factureForm,
    devisListPage: devisListPage,
    facturesListPage: facturesListPage
  };

})();
