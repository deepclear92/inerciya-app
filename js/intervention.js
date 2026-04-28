/**
 * @file intervention.js
 * @description Module de gestion des interventions pour l'application INERCIYA.
 * Permet la creation, la modification, la suppression, le filtrage et le calcul
 * des montants lies aux interventions techniques.
 * @requires INERCIYA_CONFIG
 * @requires Utils
 * @requires Validators
 * @requires Storage
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Module global de gestion des interventions.
 * @global
 * @namespace Intervention
 */
const Intervention = (function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  Utilitaires internes                                              */
  /* ------------------------------------------------------------------ */

  /**
   * Arrondit un nombre a deux decimales.
   * @param {number} n — Nombre a arrondir.
   * @returns {number} Nombre arrondi.
   * @private
   */
  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  /**
   * Retourne le debut et la fin d'une periode donnee.
   * @param {'today'|'week'|'month'|'all'} period — Periode souhaitee.
   * @returns {{start: Date, end: Date}} Bornes de la periode.
   * @private
   */
  function getPeriodBounds(period) {
    var now = new Date();
    var start, end;

    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    switch (period) {
      case 'today':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        break;
      case 'week':
        var day = now.getDay() === 0 ? 6 : now.getDay() - 1; // lundi = 0
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day, 0, 0, 0, 0);
        break;
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        break;
      case 'all':
      default:
        start = new Date(0);
        break;
    }

    return { start: start, end: end };
  }

  /**
   * Verifie qu'une date d'intervention tombe dans une periode.
   * @param {string} dateStr — Date au format ISO ou JJ/MM/AAAA.
   * @param {{start: Date, end: Date}} bounds — Bornes de la periode.
   * @returns {boolean}
   * @private
   */
  function isInPeriod(dateStr, bounds) {
    if (!dateStr) return false;
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    return d >= bounds.start && d <= bounds.end;
  }

  /* ------------------------------------------------------------------ */
  /*  Methodes publiques                                                */
  /* ------------------------------------------------------------------ */

  /**
   * Cree une nouvelle intervention.
   * Valide les champs obligatoires, genere un numero unique, calcule les totaux
   * et sauvegarde l'intervention avec le statut « brouillon ».
   *
   * @param {Object} data — Donnees de l'intervention.
   * @param {string} data.technicienNom — Nom du technicien.
   * @param {Object} data.client — Informations du client.
   * @param {string} data.client.nom — Nom du client.
   * @param {string} data.client.adresse — Adresse du client.
   * @param {string} data.client.codePostal — Code postal du client.
   * @param {string} data.client.ville — Ville du client.
   * @param {string} data.constat — Constat de l'intervention.
   * @param {string} data.travauxEffectues — Description des travaux effectues.
   * @returns {Object|null} L'intervention creee ou `null` en cas d'erreur.
   */
  function create(data) {
    if (!data) {
      console.error('[Intervention] Donnees manquantes.');
      return null;
    }

    /* Validation des champs obligatoires */
    var required = [
      { field: 'technicienNom', value: data.technicienNom },
      { field: 'client.nom', value: data.client && data.client.nom },
      { field: 'client.adresse', value: data.client && data.client.adresse },
      { field: 'client.codePostal', value: data.client && data.client.codePostal },
      { field: 'client.ville', value: data.client && data.client.ville },
      { field: 'constat', value: data.constat },
      { field: 'travauxEffectues', value: data.travauxEffectues }
    ];

    for (var i = 0; i < required.length; i++) {
      if (!required[i].value || (typeof required[i].value === 'string' && required[i].value.trim() === '')) {
        console.error('[Intervention] Champ obligatoire manquant : ' + required[i].field);
        if (typeof Utils !== 'undefined' && Utils.showToast) {
          Utils.showToast('Champ obligatoire manquant : ' + required[i].field, 'error');
        }
        return null;
      }
    }

    /* Generation du numero */
    var numero = Storage.getNextNumber('intervention');

    /* Calcul des totaux */
    var totals = calculateTotals(data);

    /* Construction de l'objet intervention */
    var intervention = Object.assign({}, data, totals, {
      id: Utils.generateUUID(),
      numero: numero,
      statut: 'brouillon',
      dateCreation: new Date().toISOString(),
      dateModification: new Date().toISOString(),
      photos: data.photos || [],
      signatures: data.signatures || {}
    });

    /* Sauvegarde */
    Storage.add('interventions', intervention);

    return intervention;
  }

  /**
   * Recupere une intervention par son identifiant.
   * @param {string} id — Identifiant de l'intervention.
   * @returns {Object|null} L'intervention trouvee ou `null`.
   */
  function getById(id) {
    return Storage.getById('interventions', id);
  }

  /**
   * Met a jour une intervention existante.
   * Recalcule automatiquement les totaux avant la sauvegarde.
   *
   * @param {string} id — Identifiant de l'intervention a mettre a jour.
   * @param {Object} data — Nouvelles donnees (fusion avec les anciennes).
   * @returns {Object|null} L'intervention mise a jour ou `null`.
   */
  function update(id, data) {
    if (!id || !data) {
      console.error('[Intervention] Identifiant ou donnees manquants pour la mise a jour.');
      return null;
    }

    var existing = Storage.getById('interventions', id);
    if (!existing) {
      console.error('[Intervention] Intervention introuvable : ' + id);
      return null;
    }

    var merged = Object.assign({}, existing, data);
    var totals = calculateTotals(merged);
    Object.assign(merged, totals, { dateModification: new Date().toISOString() });

    Storage.update('interventions', id, merged);

    return merged;
  }

  /**
   * Supprime une intervention apres confirmation de l'utilisateur.
   * @param {string} id — Identifiant de l'intervention a supprimer.
   * @returns {boolean} `true` si la suppression a ete effectuee.
   */
  function deleteIntervention(id) {
    if (!id) return false;

    if (!confirm('Etes-vous sur de vouloir supprimer cette intervention ?')) {
      return false;
    }

    Storage.remove('interventions', id);
    return true;
  }

  /**
   * Liste les interventions en appliquant des filtres optionnels.
   * Le resultat est trie par date de creation decroissante.
   *
   * @param {Object} [filters] — Criteres de filtrage.
   * @param {string} [filters.status] — Statut souhaite.
   * @param {string} [filters.type] — Type d'intervention.
   * @param {string} [filters.period] — Periode ('today', 'week', 'month', 'all').
   * @param {string} [filters.query] — Terme de recherche libre.
   * @returns {Array<Object>} Liste filtree et triee d'interventions.
   */
  function list(filters) {
    var all = Storage.getAll ? Storage.getAll('interventions') : [];
    if (!all) all = [];
    var results = all.slice();

    if (filters) {
      /* Filtre par statut */
      if (filters.status && filters.status !== 'all' && filters.status !== '') {
        results = results.filter(function (item) {
          return item.statut === filters.status;
        });
      }

      /* Filtre par type */
      if (filters.type && filters.type !== 'all' && filters.type !== '') {
        results = results.filter(function (item) {
          return item.type === filters.type;
        });
      }

      /* Filtre par periode */
      if (filters.period && filters.period !== 'all') {
        var bounds = getPeriodBounds(filters.period);
        results = results.filter(function (item) {
          return isInPeriod(item.dateCreation || item.date, bounds);
        });
      }

      /* Recherche textuelle */
      if (filters.query && filters.query.trim() !== '') {
        var q = filters.query.trim().toLowerCase();
        results = results.filter(function (item) {
          var numero = (item.numero || '').toLowerCase();
          var clientNom = (item.client && item.client.nom ? item.client.nom : '').toLowerCase();
          return numero.indexOf(q) !== -1 || clientNom.indexOf(q) !== -1;
        });
      }
    }

    /* Tri par date decroissante */
    results.sort(function (a, b) {
      var dA = new Date(a.dateCreation || a.date || 0);
      var dB = new Date(b.dateCreation || b.date || 0);
      return dB - dA;
    });

    return results;
  }

  /**
   * Recupere les interventions ayant un statut donne.
   * @param {string} status — Statut recherche (ex. 'brouillon', 'valide', 'envoye').
   * @returns {Array<Object>} Interventions correspondantes.
   */
  function getByStatus(status) {
    return list({ status: status });
  }

  /**
   * Recherche des interventions par numero ou nom de client (insensible a la casse).
   * @param {string} query — Terme de recherche.
   * @returns {Array<Object>} Interventions correspondantes.
   */
  function search(query) {
    return list({ query: query });
  }

  /**
   * Met a jour le statut d'une intervention.
   * @param {string} id — Identifiant de l'intervention.
   * @param {string} status — Nouveau statut.
   * @returns {Object|null} L'intervention mise a jour ou `null`.
   */
  function markAs(id, status) {
    if (!id || !status) return null;
    return update(id, { statut: status });
  }

  /**
   * Calcule l'ensemble des montants d'une intervention :
   * pieces HT, main-d'oeuvre HT, total HT, TVA et TTC.
   *
   * @param {Object} data — Donnees de l'intervention.
   * @param {Array<Object>} [data.pieces] — Liste de pieces ({designation, quantite, prixUnitaire}).
   * @param {number} [data.heuresMainOeuvre] — Nombre d'heures de main-d'oeuvre.
   * @param {number} [data.tauxHoraire] — Taux horaire (par defaut celui de la config).
   * @returns {Object} Objet contenant montantPiecesHT, montantMainOeuvreHT, totalHT, montantTVA, totalTTC.
   */
  function calculateTotals(data) {
    var tauxTVA = INERCIYA_CONFIG.tauxTVA;
    var tauxHoraire = (data && data.tauxHoraire) ? parseFloat(data.tauxHoraire) : INERCIYA_CONFIG.tauxHoraire;

    /* Montant des pieces */
    var montantPiecesHT = 0;
    if (data && data.pieces && Array.isArray(data.pieces)) {
      for (var i = 0; i < data.pieces.length; i++) {
        var piece = data.pieces[i];
        var qty = parseFloat(piece.quantite) || 0;
        var prix = parseFloat(piece.prixUnitaireHT || piece.prixUnitaire) || 0;
        montantPiecesHT += qty * prix;
      }
    }
    montantPiecesHT = round2(montantPiecesHT);

    /* Montant de la main-d'oeuvre */
    var heures = (data && parseFloat(data.heuresMainOeuvre)) || 0;
    var montantMainOeuvreHT = round2(heures * tauxHoraire);

    /* Totaux */
    var totalHT = round2(montantPiecesHT + montantMainOeuvreHT);
    var montantTVA = round2(totalHT * tauxTVA);
    var totalTTC = round2(totalHT + montantTVA);

    return {
      montantPiecesHT: montantPiecesHT,
      montantMainOeuvreHT: montantMainOeuvreHT,
      totalHT: totalHT,
      montantTVA: montantTVA,
      totalTTC: totalTTC
    };
  }

  /**
   * Calcule les statistiques du tableau de bord pour une periode donnee.
   *
   * @param {'today'|'week'|'month'|'all'} [period='all'] — Periode de calcul.
   * @returns {{total: number, enAttente: number, traites: number, chiffreAffaires: number}}
   *   Objet contenant le nombre total d'interventions, celles en attente,
   *   celles traitees et le chiffre d'affaires TTC cumule.
   */
  function getStats(period) {
    period = period || 'all';
    var interventions = list({ period: period });

    var total = interventions.length;
    var enAttente = 0;
    var traites = 0;
    var chiffreAffaires = 0;

    for (var i = 0; i < interventions.length; i++) {
      var item = interventions[i];

      if (item.statut === 'brouillon' || item.statut === 'en_attente') {
        enAttente++;
      } else {
        traites++;
      }

      chiffreAffaires += parseFloat(item.totalTTC) || 0;
    }

    return {
      total: total,
      enAttente: enAttente,
      traites: traites,
      chiffreAffaires: round2(chiffreAffaires)
    };
  }

  /* ------------------------------------------------------------------ */
  /*  API publique                                                      */
  /* ------------------------------------------------------------------ */

  return {
    create: create,
    getById: getById,
    update: update,
    delete: deleteIntervention,
    list: list,
    getByStatus: getByStatus,
    search: search,
    markAs: markAs,
    calculateTotals: calculateTotals,
    getStats: getStats
  };
})();
