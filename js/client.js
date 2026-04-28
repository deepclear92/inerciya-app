/**
 * @file client.js
 * @description Module de gestion des clients pour l'application INERCIYA.
 * Permet la lecture, la sauvegarde, la recherche de clients et l'extraction
 * des informations client depuis une intervention existante.
 * @requires INERCIYA_CONFIG
 * @requires Utils
 * @requires Storage
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Module global de gestion des clients.
 * @global
 * @namespace Client
 */
const Client = (function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  Methodes publiques                                                */
  /* ------------------------------------------------------------------ */

  /**
   * Recupere la liste complete des clients enregistres.
   * @returns {Array<Object>} Tableau de clients.
   */
  function getAll() {
    var clients = Storage.getAll('clients');
    return Array.isArray(clients) ? clients : [];
  }

  /**
   * Recupere un client par son identifiant.
   * @param {string} id — Identifiant du client.
   * @returns {Object|null} Le client trouve ou `null`.
   */
  function getById(id) {
    if (!id) return null;
    return Storage.getById('clients', id);
  }

  /**
   * Enregistre ou met a jour un client.
   * Si le client possede un identifiant existant, il est mis a jour ;
   * sinon, un nouveau client est cree avec un identifiant genere automatiquement.
   *
   * @param {Object} clientData — Donnees du client.
   * @param {string} [clientData.id] — Identifiant existant (mise a jour) ou absent (creation).
   * @param {string} clientData.nom — Nom du client.
   * @param {string} [clientData.adresse] — Adresse postale.
   * @param {string} [clientData.codePostal] — Code postal.
   * @param {string} [clientData.ville] — Ville.
   * @param {string} [clientData.telephone] — Numero de telephone.
   * @param {string} [clientData.email] — Adresse e-mail.
   * @returns {Object|null} Le client sauvegarde ou `null` en cas d'erreur.
   */
  function save(clientData) {
    if (!clientData) {
      console.error('[Client] Donnees client manquantes.');
      return null;
    }

    if (!clientData.nom || clientData.nom.trim() === '') {
      console.error('[Client] Le nom du client est obligatoire.');
      if (typeof Utils !== 'undefined' && Utils.showToast) {
        Utils.showToast('Le nom du client est obligatoire.', 'error');
      }
      return null;
    }

    /* Mise a jour si un identifiant est fourni et existe deja */
    if (clientData.id) {
      var existing = Storage.getById('clients', clientData.id);
      if (existing) {
        var updated = Object.assign({}, existing, clientData, {
          dateModification: new Date().toISOString()
        });
        Storage.update('clients', clientData.id, updated);
        return updated;
      }
    }

    /* Creation d'un nouveau client */
    var newClient = Object.assign({}, clientData, {
      id: (typeof Utils !== 'undefined' && Utils.generateId) ? Utils.generateId() : 'CLI-' + Date.now(),
      dateCreation: new Date().toISOString(),
      dateModification: new Date().toISOString()
    });

    Storage.add('clients', newClient);
    return newClient;
  }

  /**
   * Recherche des clients par nom (insensible a la casse).
   * @param {string} query — Terme de recherche.
   * @returns {Array<Object>} Clients dont le nom correspond.
   */
  function search(query) {
    if (!query || typeof query !== 'string' || query.trim() === '') {
      return getAll();
    }

    var q = query.trim().toLowerCase();
    var all = getAll();

    return all.filter(function (client) {
      var nom = (client.nom || '').toLowerCase();
      return nom.indexOf(q) !== -1;
    });
  }

  /**
   * Extrait les informations client depuis une intervention existante.
   * @param {string} interventionId — Identifiant de l'intervention.
   * @returns {Object|null} Objet client extrait ou `null` si l'intervention n'existe pas
   *   ou ne contient pas de donnees client.
   */
  function getFromIntervention(interventionId) {
    if (!interventionId) return null;

    var intervention = Storage.getById('interventions', interventionId);
    if (!intervention || !intervention.client) {
      return null;
    }

    return Object.assign({}, intervention.client);
  }

  /* ------------------------------------------------------------------ */
  /*  API publique                                                      */
  /* ------------------------------------------------------------------ */

  return {
    getAll: getAll,
    getById: getById,
    save: save,
    search: search,
    getFromIntervention: getFromIntervention
  };
})();
