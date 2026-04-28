/**
 * @file email.js
 * @description Module d'envoi de courriels pour l'application INERCIYA.
 * Utilise la bibliotheque EmailJS pour envoyer les rapports d'intervention
 * par courriel, puis met a jour le statut de l'intervention.
 * @requires INERCIYA_CONFIG
 * @requires Utils
 * @requires Storage
 * @requires Intervention
 * @requires emailjs (bibliotheque externe)
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Module global d'envoi de courriels.
 * @global
 * @namespace Email
 */
const Email = (function () {
  'use strict';

  /** @type {boolean} Indique si EmailJS a ete initialise */
  var _initialized = false;

  /* ------------------------------------------------------------------ */
  /*  Methodes publiques                                                */
  /* ------------------------------------------------------------------ */

  /**
   * Initialise le service EmailJS avec la cle publique configuree.
   * Ne fait rien si la bibliotheque EmailJS n'est pas chargee.
   * @returns {boolean} `true` si l'initialisation a reussi.
   */
  function init() {
    /* Si EmailJS desactive dans la config (mode demo), ne pas initialiser */
    if (INERCIYA_CONFIG.emailjs && INERCIYA_CONFIG.emailjs.enabled === false) {
      console.info('[Email] Mode demo : EmailJS desactive dans la config (envoi simule).');
      return false;
    }

    if (typeof emailjs === 'undefined') {
      console.warn('[Email] La bibliotheque EmailJS n\'est pas chargee. Mode demo active (envoi simule).');
      return false;
    }

    try {
      var publicKey = INERCIYA_CONFIG.emailjs.publicKey;
      emailjs.init(publicKey);
      _initialized = true;
      console.info('[Email] EmailJS initialise avec succes.');
      return true;
    } catch (e) {
      console.error('[Email] Erreur lors de l\'initialisation d\'EmailJS (mode demo active) :', e);
      return false;
    }
  }

  /**
   * Indique si EmailJS est operationnel.
   * @returns {boolean}
   */
  function isReady() {
    return _initialized;
  }

  /**
   * Envoie le rapport d'une intervention par courriel via EmailJS.
   * Construit les parametres du modele a partir des donnees de l'intervention,
   * appelle `emailjs.send()`, puis marque l'intervention comme « envoye »
   * en cas de succes.
   *
   * @param {string} interventionId — Identifiant de l'intervention a envoyer.
   * @returns {Promise<Object>} Promesse resolue avec la reponse EmailJS en cas de succes.
   * @throws {Error} Si EmailJS n'est pas initialise ou si l'intervention est introuvable.
   */
  function sendIntervention(interventionId, options) {
    options = options || {};
    var documents = options.documents || ['rapport'];
    var customRecipient = options.recipient || null;
    var customMessage = options.message || '';

    return new Promise(function (resolve, reject) {
      /* Recuperation de l'intervention */
      var intervention = Storage.getById('interventions', interventionId);
      if (!intervention) {
        var errNotFound = new Error('[Email] Intervention introuvable : ' + interventionId);
        console.error(errNotFound.message);
        if (typeof Utils !== 'undefined' && Utils.showToast) {
          Utils.showToast('Intervention introuvable.', 'error');
        }
        reject(errNotFound);
        return;
      }

      var client = intervention.client || {};
      var recipient = customRecipient || client.email || INERCIYA_CONFIG.company.email;
      var docsLabel = documents.map(function(d) {
        return d === 'rapport' ? 'Rapport' : (d === 'devis' ? 'Devis' : 'Facture');
      }).join(', ');

      /* MODE DEMO : EmailJS non disponible ou desactive */
      if (!_initialized || typeof emailjs === 'undefined' || (INERCIYA_CONFIG.emailjs && INERCIYA_CONFIG.emailjs.enabled === false)) {
        console.info('[Email][DEMO] Envoi simule a "' + recipient + '" (' + docsLabel + ')');

        /* Logger l'envoi en historique */
        var emailLog = Storage.get('email_log') || [];
        emailLog.unshift({
          id: 'demo-' + Date.now(),
          dateEnvoi: new Date().toISOString(),
          interventionId: interventionId,
          interventionNumero: intervention.numero,
          recipient: recipient,
          documents: documents,
          message: customMessage,
          mode: 'demo'
        });
        if (emailLog.length > 100) emailLog = emailLog.slice(0, 100);
        Storage.set('email_log', emailLog);

        /* Mise a jour du statut intervention */
        if (documents.indexOf('rapport') !== -1 && intervention.statut === 'brouillon') {
          try { Intervention.markAs(interventionId, 'envoye'); } catch(e) {}
        }

        if (typeof Utils !== 'undefined' && Utils.showToast) {
          Utils.showToast('Email simul\u00e9 envoy\u00e9 \u00e0 ' + recipient + ' (' + docsLabel + ') \u2014 Mode d\u00e9mo', 'success', 4000);
        }
        resolve({ status: 200, mode: 'demo', recipient: recipient });
        return;
      }

      /* MODE REEL : EmailJS configure */
      var templateParams = {
        to_email: recipient,
        subject: 'INERCIYA \u2014 ' + docsLabel + ' N\u00b0 ' + (intervention.numero || intervention.id),
        documents: docsLabel,
        message: customMessage,
        technicien: intervention.technicienNom || '',
        date: _formatDate(intervention.dateCreation || intervention.date),
        client_nom: client.nom || '',
        client_adresse: client.adresse || '',
        client_code_postal: client.codePostal || '',
        client_ville: client.ville || '',
        client_telephone: client.telephone || '',
        type: intervention.type || '',
        description: intervention.description || '',
        constat: intervention.constat || '',
        travaux: intervention.travauxEffectues || '',
        montant_ttc: _formatMoney(intervention.totalTTC),
        lien_rapport: _buildReportLink(intervention)
      };

      var serviceId = INERCIYA_CONFIG.emailjs.serviceId;
      var templateId = INERCIYA_CONFIG.emailjs.templateId;

      emailjs.send(serviceId, templateId, templateParams)
        .then(function (response) {
          console.info('[Email] Courriel envoye avec succes a ' + recipient);

          if (documents.indexOf('rapport') !== -1) {
            try { Intervention.markAs(interventionId, 'envoye'); } catch(e) {}
          }

          if (typeof Utils !== 'undefined' && Utils.showToast) {
            Utils.showToast('Email envoy\u00e9 \u00e0 ' + recipient, 'success');
          }
          resolve(response);
        })
        .catch(function (error) {
          console.error('[Email] Echec de l\'envoi :', error);
          if (typeof Utils !== 'undefined' && Utils.showToast) {
            Utils.showToast('Erreur lors de l\'envoi du courriel. Veuillez reessayer.', 'error');
          }
          reject(error);
        });
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Utilitaires internes                                              */
  /* ------------------------------------------------------------------ */

  /**
   * Formate une date ISO en format JJ/MM/AAAA.
   * @param {string} dateStr — Date au format ISO.
   * @returns {string} Date formatee ou chaine vide.
   * @private
   */
  function _formatDate(dateStr) {
    if (!dateStr) return '';
    try {
      var d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      var jour = String(d.getDate()).padStart(2, '0');
      var mois = String(d.getMonth() + 1).padStart(2, '0');
      var annee = d.getFullYear();
      return jour + '/' + mois + '/' + annee;
    } catch (e) {
      return dateStr;
    }
  }

  /**
   * Formate un montant en euros.
   * @param {number} amount — Montant a formater.
   * @returns {string} Montant formate (ex. « 1 234,56 EUR »).
   * @private
   */
  function _formatMoney(amount) {
    if (amount === undefined || amount === null) return '0,00 EUR';
    try {
      return parseFloat(amount).toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }) + ' EUR';
    } catch (e) {
      return String(amount) + ' EUR';
    }
  }

  /**
   * Construit un lien vers le rapport de l'intervention.
   * @param {Object} intervention — Donnees de l'intervention.
   * @returns {string} URL du rapport.
   * @private
   */
  function _buildReportLink(intervention) {
    var baseUrl = window.location.origin + window.location.pathname;
    return baseUrl + '#/intervention/' + (intervention.id || '');
  }

  /* ------------------------------------------------------------------ */
  /*  API publique                                                      */
  /* ------------------------------------------------------------------ */

  return {
    init: init,
    sendIntervention: sendIntervention,
    isReady: isReady
  };
})();
