/**
 * @file pdf.js
 * @description Générateur de documents PDF pour l'application INERCIYA.
 * Produit des bons d'intervention, devis et factures au format PDF A4
 * à partir des données d'intervention stockées localement.
 * Utilise la bibliothèque html2pdf.js pour la conversion HTML → PDF.
 * @author INERCIYA
 * @version 1.0.0
 * @requires INERCIYA_CONFIG
 * @requires Storage
 * @requires Utils
 */

/**
 * Objet global de génération de documents PDF.
 * @global
 * @namespace PDF
 */
const PDF = (function () {
  'use strict';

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
   * Formate un nombre en euros avec le format français (ex : 1 234,56 €).
   * @param {number} n — Montant
   * @returns {string} Montant formaté
   */
  function _formatEuro(n) {
    if (n === null || n === undefined || isNaN(n)) return '0,00 €';
    return parseFloat(n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  }

  /**
   * Formate une date au format français (ex : 31/03/2026).
   * @param {string|Date} date — Date à formater
   * @returns {string} Date formatée
   */
  function _formatDate(date) {
    if (!date) return 'N/A';
    var d = (date instanceof Date) ? date : new Date(date);
    if (isNaN(d.getTime())) return 'N/A';
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  /**
   * Formate une date et heure au format français (ex : 31/03/2026 à 14h30).
   * @param {string|Date} date — Date à formater
   * @returns {string} Date et heure formatées
   */
  function _formatDateTime(date) {
    if (!date) return 'N/A';
    var d = (date instanceof Date) ? date : new Date(date);
    if (isNaN(d.getTime())) return 'N/A';
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' à ' + pad(d.getHours()) + 'h' + pad(d.getMinutes());
  }

  /**
   * Retourne la date du jour au format français.
   * @returns {string} Date formatée
   */
  function _today() {
    return _formatDate(new Date());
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
   * Génère un numéro de document unique au format PREFIX-YYYY-NNNNN.
   * @param {string} prefix — Préfixe du document (DEV, FAC)
   * @returns {string} Numéro généré
   */
  function _generateDocNumber(prefix) {
    var year = new Date().getFullYear();
    var counterKey = 'inerciya_counter_' + prefix.toLowerCase() + '_' + year;
    var count = parseInt(localStorage.getItem(counterKey) || '0', 10) + 1;
    localStorage.setItem(counterKey, String(count));
    var padded = String(count);
    while (padded.length < 5) padded = '0' + padded;
    return prefix + '-' + year + '-' + padded;
  }

  /**
   * Récupère une intervention depuis le stockage.
   * @param {string} interventionId — Identifiant de l'intervention
   * @returns {Object} Objet intervention
   * @throws {Error} Si l'intervention n'est pas trouvée
   */
  function _getIntervention(interventionId) {
    var iv = Storage.getById('interventions', interventionId);
    if (!iv) {
      throw new Error('Intervention introuvable : ' + interventionId);
    }
    return iv;
  }

  /* ──────────────────────────────────────────────
   *  STYLES CSS COMMUNS POUR LES PDF
   * ────────────────────────────────────────────── */

  /**
   * Retourne les styles CSS inline communs à tous les documents PDF.
   * @returns {string} Balise <style> complète
   */
  function _commonStyles() {
    return '<style>' +
      '* { margin: 0; padding: 0; box-sizing: border-box; }' +
      'body, html { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 11px; color: #333; line-height: 1.5; }' +
      '.page { width: 210mm; min-height: 297mm; padding: 15mm 20mm; position: relative; page-break-after: always; }' +
      '.page:last-child { page-break-after: auto; }' +
      'table { width: 100%; border-collapse: collapse; }' +
      'th, td { padding: 6px 8px; text-align: left; }' +
      'th { background: #E3F2FD; font-weight: 700; font-size: 10px; text-transform: uppercase; color: #1565C0; }' +
      'td { border-bottom: 1px solid #eee; font-size: 11px; }' +
      '.section-title { font-size: 13px; font-weight: 700; color: #1565C0; margin: 16px 0 8px 0; padding-bottom: 4px; border-bottom: 2px solid #E3F2FD; }' +
      '.info-box { background: #f8f9fa; border: 1px solid #eee; border-radius: 6px; padding: 12px; margin-bottom: 12px; }' +
      '.info-row { display: flex; margin-bottom: 4px; }' +
      '.info-label { color: #777; width: 140px; flex-shrink: 0; font-weight: 600; }' +
      '.info-value { color: #333; }' +
      '.orange-box { border-left: 4px solid #FF6F00; padding-left: 10px; background: #FFF8E1; border-radius: 0 6px 6px 0; padding: 10px 12px; margin-bottom: 12px; }' +
      '.totals-block { background: #f8f9fa; border-radius: 6px; padding: 10px 14px; margin-top: 10px; }' +
      '.totals-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 11px; }' +
      '.totals-row.total-ht { border-top: 1px solid #ccc; padding-top: 6px; margin-top: 4px; font-weight: 700; }' +
      '.totals-row.total-ttc { border-top: 2px solid #1565C0; padding-top: 6px; margin-top: 4px; font-weight: 700; font-size: 13px; color: #1565C0; }' +
      '.footer { position: absolute; bottom: 10mm; left: 20mm; right: 20mm; text-align: center; font-size: 9px; color: #aaa; border-top: 1px solid #eee; padding-top: 6px; }' +
      '.photo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }' +
      '.photo-item { text-align: center; }' +
      '.photo-item img { width: 100%; max-height: 180px; object-fit: contain; border: 1px solid #ddd; border-radius: 4px; }' +
      '.photo-label { font-size: 10px; color: #555; margin-top: 4px; }' +
      '.signature-section { margin-top: 20px; display: flex; justify-content: flex-end; }' +
      '.signature-block { text-align: center; min-width: 200px; }' +
      '.signature-block img { max-width: 200px; max-height: 80px; }' +
      '.acceptance-zone { border: 2px solid #333; border-radius: 6px; padding: 16px; margin-top: 16px; min-height: 100px; }' +
      '</style>';
  }

  /* ──────────────────────────────────────────────
   *  BLOCS RÉUTILISABLES
   * ────────────────────────────────────────────── */

  /**
   * Génère l'en-tête de l'entreprise pour les documents PDF.
   * @param {boolean} [full=true] — Si true, affiche toutes les informations ; si false, version simplifiée
   * @returns {string} HTML de l'en-tête
   */
  function _buildHeader(full) {
    if (full === undefined) full = true;
    var c = INERCIYA_CONFIG.company;

    if (!full) {
      return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;padding-bottom:10px;border-bottom:2px solid #1565C0;">' +
        '<div style="display:flex;align-items:center;gap:10px;">' +
          '<svg width="30" height="30" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="48" stroke="#1565C0" stroke-width="3" fill="#E3F2FD"/><path d="M62 28c-5.5 0-10.2 3.4-12.1 8.2L33.5 52.6a8 8 0 1 0 11.3 11.3L61.2 47.5c4.8-1.9 8.2-6.6 8.2-12.1 0-1.4-.2-2.7-.6-4l-5.4 5.4-4.2-4.2 5.4-5.4c-1.3-.4-2.6-.6-4-.6z" fill="#1565C0"/></svg>' +
          '<div>' +
            '<div style="font-size:16px;font-weight:700;color:#1565C0;">' + _esc(c.name) + '</div>' +
            '<div style="font-size:9px;color:#777;">' + _esc(c.tagline) + '</div>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:9px;color:#777;text-align:right;">' +
          _esc(c.address) + ', ' + _esc(c.zipCode) + ' ' + _esc(c.city) +
        '</div>' +
      '</div>';
    }

    return '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;padding-bottom:14px;border-bottom:3px solid #1565C0;">' +
      '<div style="display:flex;align-items:center;gap:12px;">' +
        '<svg width="50" height="50" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="48" stroke="#1565C0" stroke-width="3" fill="#E3F2FD"/><path d="M62 28c-5.5 0-10.2 3.4-12.1 8.2L33.5 52.6a8 8 0 1 0 11.3 11.3L61.2 47.5c4.8-1.9 8.2-6.6 8.2-12.1 0-1.4-.2-2.7-.6-4l-5.4 5.4-4.2-4.2 5.4-5.4c-1.3-.4-2.6-.6-4-.6z" fill="#1565C0"/></svg>' +
        '<div>' +
          '<div style="font-size:22px;font-weight:700;color:#1565C0;letter-spacing:1px;">' + _esc(c.name) + '</div>' +
          '<div style="font-size:11px;color:#555;margin-top:2px;">' + _esc(c.tagline) + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="text-align:right;font-size:10px;color:#555;line-height:1.6;">' +
        '<div>' + _esc(c.address) + '</div>' +
        '<div>' + _esc(c.zipCode) + ' ' + _esc(c.city) + '</div>' +
        (c.phone ? '<div>Tél : ' + _esc(c.phone) + '</div>' : '') +
        '<div>' + _esc(c.email) + '</div>' +
        (c.siret ? '<div style="margin-top:4px;font-size:9px;color:#999;">SIRET : ' + _esc(c.siret) + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  /**
   * Génère le bloc d'informations client pour les documents PDF.
   * @param {Object} client — Objet client (nom, adresse, codePostal, ville, telephone, email)
   * @returns {string} HTML du bloc client
   */
  function _buildClientBlock(client) {
    var cl = client || {};
    return '<div class="info-box">' +
      '<div class="section-title">Client</div>' +
      '<div style="line-height:1.8;font-size:11px;">' +
        '<div><strong>' + _esc(cl.nom) + '</strong></div>' +
        (cl.adresse ? '<div>' + _esc(cl.adresse) + '</div>' : '') +
        '<div>' + _esc(cl.codePostal) + ' ' + _esc(cl.ville) + '</div>' +
        (cl.telephone ? '<div>Tél : ' + _esc(cl.telephone) + '</div>' : '') +
        (cl.email ? '<div>Email : ' + _esc(cl.email) + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  /**
   * Génère le tableau de pièces et totaux pour les documents PDF.
   * Inclut les lignes de pièces, la ligne main-d'oeuvre et les totaux HT/TVA/TTC.
   * @param {Object} intervention — Objet intervention complet
   * @returns {string} HTML du tableau avec totaux
   */
  function _buildPiecesTable(intervention) {
    var iv = intervention || {};
    var pieces = iv.pieces || [];
    var heuresMO = parseFloat(iv.heuresMainOeuvre || iv.heuresMO) || 0;
    var tauxHoraire = parseFloat(iv.tauxHoraire) || INERCIYA_CONFIG.tauxHoraire;

    var totalPiecesHT = 0;
    var rows = '';

    for (var i = 0; i < pieces.length; i++) {
      var pc = pieces[i];
      var qte = parseFloat(pc.quantite) || 0;
      var prix = parseFloat(pc.prixUnitaireHT) || 0;
      var montant = qte * prix;
      totalPiecesHT += montant;
      rows += '<tr>' +
        '<td>' + _esc(pc.designation) + '</td>' +
        '<td style="text-align:center;">' + _esc(qte) + '</td>' +
        '<td style="text-align:right;">' + _formatEuro(prix) + '</td>' +
        '<td style="text-align:right;font-weight:600;">' + _formatEuro(montant) + '</td>' +
      '</tr>';
    }

    /* Ligne main-d'oeuvre */
    var totalMO = heuresMO * tauxHoraire;
    rows += '<tr style="background:#f8f9fa;">' +
      '<td colspan="2" style="font-weight:600;">Main-d\'oeuvre (' + heuresMO + 'h × ' + _formatEuro(tauxHoraire) + '/h)</td>' +
      '<td></td>' +
      '<td style="text-align:right;font-weight:600;">' + _formatEuro(totalMO) + '</td>' +
    '</tr>';

    var totalHT = totalPiecesHT + totalMO;
    var totalTVA = totalHT * INERCIYA_CONFIG.tauxTVA;
    var totalTTC = totalHT + totalTVA;

    return '<table>' +
      '<thead>' +
        '<tr>' +
          '<th>Désignation</th>' +
          '<th style="text-align:center;width:60px;">Qté</th>' +
          '<th style="text-align:right;width:100px;">Prix unit. HT</th>' +
          '<th style="text-align:right;width:100px;">Montant HT</th>' +
        '</tr>' +
      '</thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table>' +
    '<div class="totals-block">' +
      '<div class="totals-row"><span>Total pièces HT</span><span>' + _formatEuro(totalPiecesHT) + '</span></div>' +
      '<div class="totals-row"><span>Total main-d\'oeuvre HT</span><span>' + _formatEuro(totalMO) + '</span></div>' +
      '<div class="totals-row total-ht"><span>Total HT</span><span>' + _formatEuro(totalHT) + '</span></div>' +
      '<div class="totals-row"><span>TVA (' + (INERCIYA_CONFIG.tauxTVA * 100) + ' %)</span><span>' + _formatEuro(totalTVA) + '</span></div>' +
      '<div class="totals-row total-ttc"><span>Total TTC</span><span>' + _formatEuro(totalTTC) + '</span></div>' +
    '</div>';
  }

  /**
   * Injecte le HTML dans un conteneur caché et lance la génération PDF via html2pdf.js.
   * Le fichier est téléchargé automatiquement.
   * @param {string} htmlContent — HTML complet du document (avec styles inline)
   * @param {string} filename — Nom du fichier PDF à télécharger
   * @returns {Promise<void>} Promesse résolue une fois le téléchargement lancé
   */
  function _generatePDF(htmlContent, filename) {
    /* Vérification de la disponibilité de html2pdf */
    if (typeof html2pdf === 'undefined') {
      var errMsg = 'La bibliothèque html2pdf.js n\'est pas chargée. Veuillez l\'inclure dans la page.';
      console.error(errMsg);
      if (typeof Utils !== 'undefined' && Utils.showToast) {
        Utils.showToast(errMsg, 'error');
      } else {
        alert(errMsg);
      }
      return Promise.reject(new Error(errMsg));
    }

    /* Options html2pdf */
    var options = {
      margin: [10, 10, 10, 10],
      filename: filename,
      image: { type: 'jpeg', quality: 0.95 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        letterRendering: true,
        logging: false
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait'
      },
      pagebreak: { mode: ['css', 'legacy'] }
    };

    /* Utiliser .from(string) pour éviter les problèmes de rendu off-screen */
    return html2pdf()
      .set(options)
      .from(htmlContent, 'string')
      .save()
      .then(function () {
        if (typeof Utils !== 'undefined' && Utils.showToast) {
          Utils.showToast('Document « ' + filename + ' » téléchargé avec succès.', 'success');
        }
      })
      .catch(function (err) {
        console.error('Erreur lors de la génération du PDF :', err);
        if (typeof Utils !== 'undefined' && Utils.showToast) {
          Utils.showToast('Erreur lors de la génération du PDF.', 'error');
        }
        throw err;
      });
  }

  /* ──────────────────────────────────────────────
   *  GÉNÉRATEURS DE DOCUMENTS
   * ────────────────────────────────────────────── */

  /**
   * Génère et télécharge le bon d'intervention au format PDF (3 pages).
   * Page 1 : En-tête entreprise, informations intervention/client/équipement, constat, travaux, pièces, signature.
   * Page 2 : Toutes les photos avec labels.
   * Page 3 : Comparaison avant/après en deux colonnes.
   * @param {string} interventionId — Identifiant de l'intervention
   * @returns {Promise<void>} Promesse résolue après téléchargement
   */
  function generateBonIntervention(interventionId) {
    var iv = _getIntervention(interventionId);
    var client = iv.client || {};
    var equip = iv.equipement || {};
    var photos = iv.photos || [];
    var signatureData = iv.signature || null;

    /* ─── PAGE 1 ─── */
    var page1 = '<div class="page">' +
      _buildHeader(true) +

      /* Titre du document */
      '<div style="text-align:center;margin-bottom:18px;">' +
        '<h1 style="font-size:18px;color:#1565C0;margin:0;letter-spacing:0.5px;">BON D\'INTERVENTION N° ' + _esc(iv.numero) + '</h1>' +
      '</div>' +

      /* Info intervention */
      '<div class="info-box">' +
        '<div class="section-title">Intervention</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:16px;">' +
          '<div style="flex:1;min-width:200px;">' +
            '<div class="info-row"><span class="info-label">N° :</span><span class="info-value">' + _esc(iv.numero) + '</span></div>' +
            '<div class="info-row"><span class="info-label">Date :</span><span class="info-value">' + _esc(_formatDateTime(iv.date)) + '</span></div>' +
            '<div class="info-row"><span class="info-label">Type :</span><span class="info-value">' + _esc(_typeLabel(iv.type)) + '</span></div>' +
          '</div>' +
          '<div style="flex:1;min-width:200px;">' +
            '<div class="info-row"><span class="info-label">Technicien :</span><span class="info-value">' + _esc(iv.technicienNom || iv.technicien) + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* Client */
      _buildClientBlock(client) +

      /* Équipement */
      '<div class="info-box">' +
        '<div class="section-title">Équipement</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:16px;">' +
          '<div style="flex:1;min-width:200px;">' +
            '<div class="info-row"><span class="info-label">Type :</span><span class="info-value">' + _esc(equip.type) + '</span></div>' +
            '<div class="info-row"><span class="info-label">Marque :</span><span class="info-value">' + _esc(equip.marque) + '</span></div>' +
          '</div>' +
          '<div style="flex:1;min-width:200px;">' +
            '<div class="info-row"><span class="info-label">Modèle :</span><span class="info-value">' + _esc(equip.modele) + '</span></div>' +
            '<div class="info-row"><span class="info-label">N° série :</span><span class="info-value">' + _esc(equip.numeroSerie) + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* Constat */
      '<div class="info-box">' +
        '<div class="section-title">Constat</div>' +
        '<p style="white-space:pre-wrap;font-size:11px;margin:0;">' + _esc(iv.constat) + '</p>' +
      '</div>' +

      /* Travaux effectués */
      '<div class="info-box">' +
        '<div class="section-title">Travaux effectués</div>' +
        '<p style="white-space:pre-wrap;font-size:11px;margin:0;">' + _esc(iv.travauxEffectues) + '</p>' +
      '</div>' +

      /* Travaux à prévoir */
      (iv.travauxPrevoir
        ? '<div class="orange-box">' +
            '<div class="section-title" style="color:#FF6F00;border-bottom-color:#FFE0B2;">Travaux à prévoir</div>' +
            '<p style="white-space:pre-wrap;font-size:11px;margin:0;">' + _esc(iv.travauxPrevoir) + '</p>' +
          '</div>'
        : '') +

      /* Pièces et totaux */
      '<div style="margin-top:12px;">' +
        '<div class="section-title">Pièces, matériaux et main-d\'oeuvre</div>' +
        _buildPiecesTable(iv) +
      '</div>' +

      /* Signature */
      '<div class="signature-section">' +
        '<div class="signature-block">' +
          '<div style="font-size:10px;color:#777;margin-bottom:6px;">Signature du client</div>' +
          '<div style="font-size:10px;color:#555;margin-bottom:8px;">Date : ' + _esc(_formatDate(iv.date)) + '</div>' +
          (signatureData
            ? '<img src="' + _esc(signatureData) + '" alt="Signature"/>'
            : '<div style="border-bottom:1px solid #333;width:200px;height:60px;margin:0 auto;"></div>') +
        '</div>' +
      '</div>' +

      '<div class="footer">Page 1/3 — BON D\'INTERVENTION N° ' + _esc(iv.numero) + ' — ' + _esc(INERCIYA_CONFIG.company.name) + '</div>' +
    '</div>';

    /* ─── PAGE 2 : Photos ─── */
    var photosHtml = '';
    if (photos.length > 0) {
      var labelMap = { avant: 'Avant', apres: 'Après', detail: 'Détail', general: 'Général' };
      photosHtml = '<div class="photo-grid">';
      for (var i = 0; i < photos.length; i++) {
        var lbl = labelMap[photos[i].label] || 'Photo';
        photosHtml += '<div class="photo-item">' +
          '<img src="' + _esc(photos[i].dataUrl || photos[i].src || '') + '" alt="' + _esc(lbl) + '"/>' +
          '<div class="photo-label">' + _esc(lbl) + ' — Photo ' + (i + 1) + '</div>' +
        '</div>';
      }
      photosHtml += '</div>';
    } else {
      photosHtml = '<p style="text-align:center;color:#999;padding:40px;">Aucune photo enregistrée pour cette intervention.</p>';
    }

    var page2 = '<div class="page">' +
      _buildHeader(false) +
      '<h2 style="text-align:center;font-size:16px;color:#1565C0;margin-bottom:16px;">PHOTOS D\'INTERVENTION</h2>' +
      '<p style="text-align:center;font-size:11px;color:#777;margin-bottom:16px;">Intervention N° ' + _esc(iv.numero) + ' — ' + _esc(_formatDate(iv.date)) + '</p>' +
      photosHtml +
      '<div class="footer">Page 2/3 — BON D\'INTERVENTION N° ' + _esc(iv.numero) + ' — ' + _esc(INERCIYA_CONFIG.company.name) + '</div>' +
    '</div>';

    /* ─── PAGE 3 : Avant / Après ─── */
    var avantPhotos = [];
    var apresPhotos = [];
    for (var j = 0; j < photos.length; j++) {
      if (photos[j].label === 'avant') avantPhotos.push(photos[j]);
      else if (photos[j].label === 'apres') apresPhotos.push(photos[j]);
    }

    var avantHtml = '';
    for (var a = 0; a < avantPhotos.length; a++) {
      avantHtml += '<div class="photo-item" style="margin-bottom:10px;">' +
        '<img src="' + _esc(avantPhotos[a].dataUrl || avantPhotos[a].src || '') + '" alt="Avant"/>' +
        '<div class="photo-label">Avant — Photo ' + (a + 1) + '</div>' +
      '</div>';
    }
    if (avantPhotos.length === 0) {
      avantHtml = '<p style="text-align:center;color:#999;padding:20px;">Aucune photo « Avant »</p>';
    }

    var apresHtml = '';
    for (var b = 0; b < apresPhotos.length; b++) {
      apresHtml += '<div class="photo-item" style="margin-bottom:10px;">' +
        '<img src="' + _esc(apresPhotos[b].dataUrl || apresPhotos[b].src || '') + '" alt="Après"/>' +
        '<div class="photo-label">Après — Photo ' + (b + 1) + '</div>' +
      '</div>';
    }
    if (apresPhotos.length === 0) {
      apresHtml = '<p style="text-align:center;color:#999;padding:20px;">Aucune photo « Après »</p>';
    }

    var page3 = '<div class="page">' +
      _buildHeader(false) +
      '<h2 style="text-align:center;font-size:16px;color:#1565C0;margin-bottom:16px;">AVANT / APRÈS</h2>' +
      '<p style="text-align:center;font-size:11px;color:#777;margin-bottom:16px;">Intervention N° ' + _esc(iv.numero) + ' — ' + _esc(_formatDate(iv.date)) + '</p>' +
      '<div style="display:flex;gap:16px;">' +
        '<div style="flex:1;">' +
          '<h3 style="text-align:center;font-size:13px;color:#1565C0;margin-bottom:10px;padding-bottom:4px;border-bottom:2px solid #E3F2FD;">AVANT</h3>' +
          avantHtml +
        '</div>' +
        '<div style="width:1px;background:#ddd;"></div>' +
        '<div style="flex:1;">' +
          '<h3 style="text-align:center;font-size:13px;color:#1565C0;margin-bottom:10px;padding-bottom:4px;border-bottom:2px solid #E3F2FD;">APRÈS</h3>' +
          apresHtml +
        '</div>' +
      '</div>' +
      '<div class="footer">Page 3/3 — BON D\'INTERVENTION N° ' + _esc(iv.numero) + ' — ' + _esc(INERCIYA_CONFIG.company.name) + '</div>' +
    '</div>';

    /* Assemblage final */
    var html = _commonStyles() + '<div style="font-family:Helvetica Neue,Helvetica,Arial,sans-serif;font-size:11px;color:#333;line-height:1.5;">' +
      page1 + page2 + page3 +
    '</div>';

    var filename = 'Bon_Intervention_' + (iv.numero || interventionId).replace(/\s+/g, '_') + '.pdf';
    return _generatePDF(html, filename);
  }

  /**
   * Génère et télécharge un devis au format PDF.
   * Inclut : en-tête entreprise, numéro de devis, référence intervention, bloc client,
   * tableau des prestations, totaux, conditions commerciales et zone d'acceptation.
   * @param {string} interventionId — Identifiant de l'intervention
   * @returns {Promise<void>} Promesse résolue après téléchargement
   */
  function generateDevis(idParam, isDevisId) {
    /* Si isDevisId=true, idParam est un ID de devis; sinon ID intervention */
    var devis = null;
    var iv = null;
    if (isDevisId) {
      devis = Storage.getById('devis', idParam);
      if (!devis) throw new Error('Devis introuvable : ' + idParam);
      iv = Storage.getById('interventions', devis.interventionId) || {};
    } else {
      iv = _getIntervention(idParam);
    }

    var client = (devis && devis.client) || iv.client || {};
    var devisNumber = (devis && devis.numero) || _generateDocNumber('DEV');
    var dateDevis = (devis && devis.date) || _today();
    var pieces = (devis && devis.pieces) || iv.pieces || [];
    var heuresMO = parseFloat((devis && devis.heuresMainOeuvre) || iv.heuresMainOeuvre || iv.heuresMO) || 0;
    var tauxHoraire = parseFloat((devis && devis.tauxHoraire) || iv.tauxHoraire) || INERCIYA_CONFIG.tauxHoraire;
    var description = (devis && devis.description) || iv.constat || '';

    /* Calcul date de validité */
    var dateValidite;
    if (devis && devis.dateValidite) {
      dateValidite = devis.dateValidite;
    } else {
      var validite = new Date();
      validite.setDate(validite.getDate() + INERCIYA_CONFIG.validiteDevisJours);
      dateValidite = _formatDate(validite);
    }

    /* Calculs */
    var totalPiecesHT = 0;
    var prestationRows = '';
    for (var i = 0; i < pieces.length; i++) {
      var pc = pieces[i];
      var qte = parseFloat(pc.quantite) || 0;
      var prix = parseFloat(pc.prixUnitaireHT) || 0;
      var montant = qte * prix;
      totalPiecesHT += montant;
      prestationRows += '<tr>' +
        '<td>' + _esc(pc.designation) + '</td>' +
        '<td style="text-align:center;">' + _esc(qte) + '</td>' +
        '<td style="text-align:right;">' + _formatEuro(prix) + '</td>' +
        '<td style="text-align:right;font-weight:600;">' + _formatEuro(montant) + '</td>' +
      '</tr>';
    }
    var totalMO = heuresMO * tauxHoraire;
    prestationRows += '<tr style="background:#f8f9fa;">' +
      '<td colspan="2" style="font-weight:600;">Main-d\'oeuvre (' + heuresMO + 'h × ' + _formatEuro(tauxHoraire) + '/h)</td>' +
      '<td></td>' +
      '<td style="text-align:right;font-weight:600;">' + _formatEuro(totalMO) + '</td>' +
    '</tr>';

    var totalHT = totalPiecesHT + totalMO;
    var totalTVA = totalHT * INERCIYA_CONFIG.tauxTVA;
    var totalTTC = totalHT + totalTVA;

    var html = _commonStyles() + '<div style="font-family:Helvetica Neue,Helvetica,Arial,sans-serif;font-size:11px;color:#333;line-height:1.5;">' +
      '<div class="page">' +

        _buildHeader(true) +

        /* Titre */
        '<div style="text-align:center;margin-bottom:18px;">' +
          '<h1 style="font-size:18px;color:#1565C0;margin:0;">DEVIS N° ' + _esc(devisNumber) + '</h1>' +
        '</div>' +

        /* Métadonnées */
        '<div style="display:flex;justify-content:space-between;margin-bottom:16px;font-size:11px;">' +
          '<div>' +
            '<div><strong>Date :</strong> ' + _esc(dateDevis) + '</div>' +
            '<div><strong>Validité :</strong> ' + INERCIYA_CONFIG.validiteDevisJours + ' jours (jusqu\'au ' + _esc(dateValidite) + ')</div>' +
            '<div><strong>Réf. intervention :</strong> ' + _esc(iv.numero) + '</div>' +
          '</div>' +
        '</div>' +

        /* Client */
        _buildClientBlock(client) +

        /* Prestations */
        '<div style="margin-top:12px;">' +
          '<div class="section-title">Prestations</div>' +
          '<table>' +
            '<thead>' +
              '<tr>' +
                '<th>Désignation</th>' +
                '<th style="text-align:center;width:60px;">Qté</th>' +
                '<th style="text-align:right;width:100px;">Prix unit. HT</th>' +
                '<th style="text-align:right;width:100px;">Montant HT</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + prestationRows + '</tbody>' +
          '</table>' +
          '<div class="totals-block">' +
            '<div class="totals-row"><span>Total pièces HT</span><span>' + _formatEuro(totalPiecesHT) + '</span></div>' +
            '<div class="totals-row"><span>Total main-d\'oeuvre HT</span><span>' + _formatEuro(totalMO) + '</span></div>' +
            '<div class="totals-row total-ht"><span>Total HT</span><span>' + _formatEuro(totalHT) + '</span></div>' +
            '<div class="totals-row"><span>TVA (' + (INERCIYA_CONFIG.tauxTVA * 100) + ' %)</span><span>' + _formatEuro(totalTVA) + '</span></div>' +
            '<div class="totals-row total-ttc"><span>Total TTC</span><span>' + _formatEuro(totalTTC) + '</span></div>' +
          '</div>' +
        '</div>' +

        /* Conditions */
        '<div style="margin-top:20px;font-size:10px;color:#555;line-height:1.7;">' +
          '<div class="section-title" style="font-size:11px;">Conditions</div>' +
          '<ul style="padding-left:18px;">' +
            '<li>Devis valable ' + INERCIYA_CONFIG.validiteDevisJours + ' jours à compter de la date d\'émission.</li>' +
            '<li>Un acompte de 50 % sera demandé à la commande.</li>' +
            '<li>TVA applicable : ' + (INERCIYA_CONFIG.tauxTVA * 100) + ' %.</li>' +
            '<li>Paiement du solde à réception de la facture.</li>' +
          '</ul>' +
        '</div>' +

        /* Zone d'acceptation */
        '<div style="margin-top:20px;">' +
          '<div class="section-title" style="font-size:11px;">Acceptation du devis</div>' +
          '<div class="acceptance-zone">' +
            '<p style="font-size:10px;color:#555;margin-bottom:10px;">Bon pour accord — Date et signature précédées de la mention « Lu et approuvé » :</p>' +
            '<div style="min-height:60px;"></div>' +
          '</div>' +
        '</div>' +

        '<div class="footer">DEVIS N° ' + _esc(devisNumber) + ' — ' + _esc(INERCIYA_CONFIG.company.name) + ' — ' + _esc(dateDevis) + '</div>' +

      '</div>' +
    '</div>';

    var filename = 'Devis_' + devisNumber.replace(/\s+/g, '_') + '.pdf';
    return _generatePDF(html, filename);
  }

  /**
   * Génère et télécharge une facture au format PDF.
   * Inclut : en-tête entreprise (avec SIRET), numéro de facture, référence intervention/devis,
   * bloc client, tableau des prestations, totaux, conditions de paiement (virement, IBAN, BIC, pénalités).
   * Marque l'intervention comme « facturé » dans le stockage.
   * @param {string} interventionId — Identifiant de l'intervention
   * @returns {Promise<void>} Promesse résolue après téléchargement
   */
  function generateFacture(idParam, isFactureId) {
    var facture = null;
    var iv = null;
    if (isFactureId) {
      facture = Storage.getById('factures', idParam);
      if (!facture) throw new Error('Facture introuvable : ' + idParam);
      iv = Storage.getById('interventions', facture.interventionId) || {};
    } else {
      iv = _getIntervention(idParam);
    }

    var client = (facture && facture.client) || iv.client || {};
    var factureNumber = (facture && facture.numero) || _generateDocNumber('FAC');
    var dateFacture = (facture && facture.date) || _today();
    var pieces = (facture && facture.pieces) || iv.pieces || [];
    var heuresMO = parseFloat((facture && facture.heuresMainOeuvre) || iv.heuresMainOeuvre || iv.heuresMO) || 0;
    var tauxHoraire = parseFloat((facture && facture.tauxHoraire) || iv.tauxHoraire) || INERCIYA_CONFIG.tauxHoraire;
    var conditionsPaiement = (facture && facture.conditions) || INERCIYA_CONFIG.conditionsPaiement;
    var c = INERCIYA_CONFIG.company;

    /* Calculs */
    var totalPiecesHT = 0;
    var prestationRows = '';
    for (var i = 0; i < pieces.length; i++) {
      var pc = pieces[i];
      var qte = parseFloat(pc.quantite) || 0;
      var prix = parseFloat(pc.prixUnitaireHT) || 0;
      var montant = qte * prix;
      totalPiecesHT += montant;
      prestationRows += '<tr>' +
        '<td>' + _esc(pc.designation) + '</td>' +
        '<td style="text-align:center;">' + _esc(qte) + '</td>' +
        '<td style="text-align:right;">' + _formatEuro(prix) + '</td>' +
        '<td style="text-align:right;font-weight:600;">' + _formatEuro(montant) + '</td>' +
      '</tr>';
    }
    var totalMO = heuresMO * tauxHoraire;
    prestationRows += '<tr style="background:#f8f9fa;">' +
      '<td colspan="2" style="font-weight:600;">Main-d\'oeuvre (' + heuresMO + 'h × ' + _formatEuro(tauxHoraire) + '/h)</td>' +
      '<td></td>' +
      '<td style="text-align:right;font-weight:600;">' + _formatEuro(totalMO) + '</td>' +
    '</tr>';

    var totalHT = totalPiecesHT + totalMO;
    var totalTVA = totalHT * INERCIYA_CONFIG.tauxTVA;
    var totalTTC = totalHT + totalTVA;

    /* Référence devis éventuelle */
    var refDevis = iv.devisNumber || '';

    var html = _commonStyles() + '<div style="font-family:Helvetica Neue,Helvetica,Arial,sans-serif;font-size:11px;color:#333;line-height:1.5;">' +
      '<div class="page">' +

        _buildHeader(true) +

        /* Titre */
        '<div style="text-align:center;margin-bottom:18px;">' +
          '<h1 style="font-size:18px;color:#1565C0;margin:0;">FACTURE N° ' + _esc(factureNumber) + '</h1>' +
        '</div>' +

        /* Métadonnées */
        '<div style="display:flex;justify-content:space-between;margin-bottom:16px;font-size:11px;">' +
          '<div>' +
            '<div><strong>Date :</strong> ' + _esc(dateFacture) + '</div>' +
            '<div><strong>Réf. intervention :</strong> ' + _esc(iv.numero) + '</div>' +
            (refDevis ? '<div><strong>Réf. devis :</strong> ' + _esc(refDevis) + '</div>' : '') +
          '</div>' +
          '<div style="text-align:right;">' +
            (c.siret ? '<div><strong>SIRET :</strong> ' + _esc(c.siret) + '</div>' : '') +
          '</div>' +
        '</div>' +

        /* Client */
        _buildClientBlock(client) +

        /* Prestations */
        '<div style="margin-top:12px;">' +
          '<div class="section-title">Prestations</div>' +
          '<table>' +
            '<thead>' +
              '<tr>' +
                '<th>Désignation</th>' +
                '<th style="text-align:center;width:60px;">Qté</th>' +
                '<th style="text-align:right;width:100px;">Prix unit. HT</th>' +
                '<th style="text-align:right;width:100px;">Montant HT</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + prestationRows + '</tbody>' +
          '</table>' +
          '<div class="totals-block">' +
            '<div class="totals-row"><span>Total pièces HT</span><span>' + _formatEuro(totalPiecesHT) + '</span></div>' +
            '<div class="totals-row"><span>Total main-d\'oeuvre HT</span><span>' + _formatEuro(totalMO) + '</span></div>' +
            '<div class="totals-row total-ht"><span>Total HT</span><span>' + _formatEuro(totalHT) + '</span></div>' +
            '<div class="totals-row"><span>TVA (' + (INERCIYA_CONFIG.tauxTVA * 100) + ' %)</span><span>' + _formatEuro(totalTVA) + '</span></div>' +
            '<div class="totals-row total-ttc"><span>Total TTC</span><span>' + _formatEuro(totalTTC) + '</span></div>' +
          '</div>' +
        '</div>' +

        /* Conditions de paiement */
        '<div style="margin-top:20px;font-size:10px;color:#555;line-height:1.7;">' +
          '<div class="section-title" style="font-size:11px;">Conditions de paiement</div>' +
          '<ul style="padding-left:18px;">' +
            '<li>' + _esc(conditionsPaiement) + ' à compter de la réception de la facture.</li>' +
            (c.iban ? '<li><strong>IBAN :</strong> ' + _esc(c.iban) + '</li>' : '') +
            (c.bic ? '<li><strong>BIC :</strong> ' + _esc(c.bic) + '</li>' : '') +
            '<li>En cas de retard de paiement, des pénalités de retard seront appliquées au taux de 3 fois le taux d\'intérêt légal en vigueur.</li>' +
            '<li>Indemnité forfaitaire pour frais de recouvrement : 40,00 € (article D. 441-5 du Code de Commerce).</li>' +
            (c.tvaIntra ? '<li><strong>TVA Intracommunautaire :</strong> ' + _esc(c.tvaIntra) + '</li>' : '') +
          '</ul>' +
        '</div>' +

        '<div class="footer">FACTURE N° ' + _esc(factureNumber) + ' — ' + _esc(c.name) + ' — SIRET : ' + _esc(c.siret) + ' — ' + _esc(dateFacture) + '</div>' +

      '</div>' +
    '</div>';

    /* Marquer l'intervention comme facturée seulement si appel depuis intervention */
    if (!isFactureId && iv && iv.id) {
      try {
        Storage.update('interventions', iv.id, {
          statut: 'facture',
          factureNumber: factureNumber,
          dateFacture: new Date().toISOString()
        });
      } catch (e) {
        console.warn('Impossible de mettre à jour le statut de l\'intervention :', e);
      }
    }

    var filename = 'Facture_' + factureNumber.replace(/\s+/g, '_') + '.pdf';
    return _generatePDF(html, filename);
  }

  /* ──────────────────────────────────────────────
   *  API PUBLIQUE
   * ────────────────────────────────────────────── */

  return {
    generateBonIntervention: generateBonIntervention,
    generateDevis: generateDevis,
    generateFacture: generateFacture,
    _buildHeader: _buildHeader,
    _buildClientBlock: _buildClientBlock,
    _buildPiecesTable: _buildPiecesTable,
    _generatePDF: _generatePDF
  };

})();
