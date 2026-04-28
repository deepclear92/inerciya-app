/**
 * @file storage.js
 * @description Module de persistance des données de l'application INERCIYA.
 * Utilise localStorage avec le préfixe « inerciya_ » pour toutes les clés.
 * Fournit un système CRUD par collection, une numérotation automatique
 * et des données de démonstration.
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Objet global gérant la persistance des données via localStorage.
 * Toutes les clés sont préfixées par « inerciya_ ».
 * @global
 * @namespace Storage
 */
const Storage = {

  /**
   * Préfixe appliqué à toutes les clés localStorage.
   * @type {string}
   * @private
   */
  _prefix: 'inerciya_',

  // =========================================================================
  //  Opérations de base
  // =========================================================================

  /**
   * Récupère une valeur depuis localStorage et la désérialise.
   * @param {string} key — Clé (sans le préfixe)
   * @returns {*} Valeur désérialisée ou null en cas d'erreur
   */
  get(key) {
    try {
      var raw = localStorage.getItem(Storage._prefix + key);
      if (raw === null) return null;
      return JSON.parse(raw);
    } catch (e) {
      console.error('[Storage] Erreur de lecture pour la clé "' + key + '" :', e);
      return null;
    }
  },

  /**
   * Sérialise et enregistre une valeur dans localStorage.
   * Affiche un toast d'erreur si le quota est dépassé.
   * @param {string} key — Clé (sans le préfixe)
   * @param {*} value — Valeur à stocker
   * @returns {boolean} true si l'opération a réussi
   */
  set(key, value) {
    try {
      localStorage.setItem(Storage._prefix + key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('[Storage] Erreur d\'écriture pour la clé "' + key + '" :', e);
      if (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014) {
        if (typeof Utils !== 'undefined' && Utils.showToast) {
          Utils.showToast(
            'Espace de stockage insuffisant. Veuillez supprimer des données.',
            'error',
            5000
          );
        }
      }
      return false;
    }
  },

  // =========================================================================
  //  Opérations sur les collections
  // =========================================================================

  /**
   * Récupère toutes les entrées d'une collection.
   * @param {string} collection — Nom de la collection
   * @returns {Array<Object>} Tableau d'objets, ou tableau vide si inexistant
   */
  getAll(collection) {
    var data = Storage.get(collection);
    return Array.isArray(data) ? data : [];
  },

  /**
   * Recherche un élément par son identifiant dans une collection.
   * @param {string} collection — Nom de la collection
   * @param {string} id — Identifiant de l'élément recherché
   * @returns {Object|null} L'élément trouvé ou null
   */
  getById(collection, id) {
    var items = Storage.getAll(collection);
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  },

  /**
   * Ajoute un nouvel élément à une collection.
   * Génère automatiquement un UUID, la date de création et la date de modification.
   * @param {string} collection — Nom de la collection
   * @param {Object} item — Données de l'élément (sans id ni dates)
   * @returns {Object} L'élément ajouté avec son id et ses dates
   */
  add(collection, item) {
    var items = Storage.getAll(collection);
    var now = new Date().toISOString();

    var newItem = Object.assign({}, item, {
      id: item.id || Utils.generateUUID(),
      dateCreation: item.dateCreation || now,
      dateModification: now
    });

    items.push(newItem);
    Storage.set(collection, items);
    return newItem;
  },

  /**
   * Met à jour un élément existant dans une collection.
   * Fusionne les nouvelles données avec les données existantes
   * et met à jour la date de modification.
   * @param {string} collection — Nom de la collection
   * @param {string} id — Identifiant de l'élément à modifier
   * @param {Object} data — Données à fusionner
   * @returns {Object|null} L'élément mis à jour ou null si introuvable
   */
  update(collection, id, data) {
    var items = Storage.getAll(collection);
    var index = -1;

    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) {
        index = i;
        break;
      }
    }

    if (index === -1) return null;

    items[index] = Object.assign({}, items[index], data, {
      dateModification: new Date().toISOString()
    });

    Storage.set(collection, items);
    return items[index];
  },

  /**
   * Supprime un élément d'une collection par son identifiant.
   * @param {string} collection — Nom de la collection
   * @param {string} id — Identifiant de l'élément à supprimer
   * @returns {boolean} true si l'élément a été trouvé et supprimé
   */
  remove(collection, id) {
    var items = Storage.getAll(collection);
    var initialLength = items.length;

    var filtered = items.filter(function (item) {
      return item.id !== id;
    });

    if (filtered.length === initialLength) return false;

    Storage.set(collection, filtered);
    return true;
  },

  // =========================================================================
  //  Numérotation automatique
  // =========================================================================

  /**
   * Génère le prochain numéro séquentiel pour un type de document donné.
   * Le compteur est réinitialisé chaque année.
   * @param {string} type — Type de document : 'intervention' → INT, 'devis' → DEV, 'facture' → FAC
   * @returns {string} Numéro formaté, ex. "INT-2026-00001"
   */
  getNextNumber(type) {
    // Correspondance type → préfixe
    var prefixes = {
      intervention: 'INT',
      devis: 'DEV',
      facture: 'FAC'
    };

    var prefix = prefixes[type] || type.toUpperCase().substring(0, 3);
    var currentYear = new Date().getFullYear();

    // Récupérer les compteurs existants
    var counters = Storage.get('counters') || {};

    var counterKey = prefix + '_' + currentYear;

    // Vérifier si le compteur existe pour cette année
    if (!counters[counterKey]) {
      counters[counterKey] = 0;
    }

    // Incrémenter
    counters[counterKey]++;

    // Sauvegarder
    Storage.set('counters', counters);

    // Formater le numéro avec zéros de remplissage sur 5 chiffres
    var number = String(counters[counterKey]).padStart(5, '0');

    return prefix + '-' + currentYear + '-' + number;
  },

  // =========================================================================
  //  Utilitaires de stockage
  // =========================================================================

  /**
   * Supprime toutes les clés localStorage préfixées par « inerciya_ ».
   */
  clearAll() {
    var keysToRemove = [];

    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (key && key.indexOf(Storage._prefix) === 0) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(function (key) {
      localStorage.removeItem(key);
    });
  },

  /**
   * Calcule l'espace approximatif utilisé par les données INERCIYA dans localStorage.
   * @returns {number} Taille en kilo-octets (Ko)
   */
  getStorageSize() {
    var totalBytes = 0;

    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (key && key.indexOf(Storage._prefix) === 0) {
        var value = localStorage.getItem(key) || '';
        // Chaque caractère en UTF-16 = 2 octets
        totalBytes += (key.length + value.length) * 2;
      }
    }

    return Math.round((totalBytes / 1024) * 100) / 100;
  },

  // =========================================================================
  //  Données de démonstration
  // =========================================================================

  /**
   * Crée des données de démonstration réalistes si le localStorage est vide.
   * Génère 5 interventions variées avec des clients, adresses et types différents.
   * Les photos ne sont pas incluses (trop volumineuses en base64 pour la démo).
   */
  seedDemoData() {
    // Vérifier si des interventions existent déjà
    var existing = Storage.getAll('interventions');
    if (existing.length > 0) return;

    var now = new Date();

    /**
     * Crée une date décalée par rapport à maintenant
     * @param {number} joursAvant — Nombre de jours en arrière
     * @param {number} [heures=9] — Heure du jour
     * @returns {string} Date ISO
     * @private
     */
    function dateRelative(joursAvant, heures) {
      var d = new Date(now);
      d.setDate(d.getDate() - joursAvant);
      d.setHours(heures || 9, 0, 0, 0);
      return d.toISOString();
    }

    var demoInterventions = [
      {
        id: Utils.generateUUID(),
        numero: 'INT-' + now.getFullYear() + '-00001',
        type: 'chauffage_entretien',
        technicienNom: 'Jean Dupont',
        date: dateRelative(10, 9),
        statut: 'approuve',
        dateCreation: dateRelative(15, 8),
        dateModification: dateRelative(12, 14),
        dateIntervention: dateRelative(10, 9),
        heuresMainOeuvre: 1.5,
        tauxHoraire: 45,
        client: {
          nom: 'Dupont',
          prenom: 'Marie',
          telephone: '06 12 34 56 78',
          email: 'marie.dupont@orange.fr',
          adresse: '45 avenue Charles de Gaulle',
          codePostal: '92200',
          ville: 'Neuilly-sur-Seine'
        },
        constat: 'Entretien annuel de la chaudière gaz murale Saunier Duval Thema Classic. '
          + 'Vérification du brûleur, nettoyage du corps de chauffe, contrôle des fumées '
          + 'et du taux de CO. Remplacement du joint de la trappe de visite.',
        travauxEffectues: 'Chaudière en bon état général. Recommandé le remplacement du vase d\'expansion '
          + 'lors de la prochaine intervention.',
        pieces: [
          { designation: 'Entretien chaudière gaz — forfait annuel', quantite: 1, prixUnitaireHT: 120, montant: 120 },
          { designation: 'Joint trappe de visite', quantite: 1, prixUnitaireHT: 8.50, montant: 8.50 },
          { designation: 'Déplacement zone Neuilly', quantite: 1, prixUnitaireHT: 30, montant: 30 }
        ],
        totalHT: 158.50,
        totalTVA: 31.70,
        totalTTC: 190.20,
        photos: []
      },
      {
        id: Utils.generateUUID(),
        numero: 'INT-' + now.getFullYear() + '-00002',
        type: 'plomberie_fuite',
        technicienNom: 'Jean Dupont',
        date: dateRelative(11, 14),
        statut: 'facture',
        dateCreation: dateRelative(12, 10),
        dateModification: dateRelative(8, 16),
        dateIntervention: dateRelative(11, 14),
        heuresMainOeuvre: 1.5,
        tauxHoraire: 45,
        client: {
          nom: 'Martin',
          prenom: 'Jean-Pierre',
          telephone: '07 98 76 54 32',
          email: 'jp.martin@gmail.com',
          adresse: '12 rue de Longchamp',
          codePostal: '75016',
          ville: 'Paris'
        },
        constat: 'Fuite importante sous l\'évier de la cuisine. Le siphon en PVC est fissuré '
          + 'et le flexible d\'alimentation d\'eau chaude présente des traces de corrosion. '
          + 'Remplacement complet du siphon et des deux flexibles d\'alimentation.',
        travauxEffectues: 'Intervention en urgence. Le client a été prévenu du risque de dégât des eaux '
          + 'si l\'intervention était retardée. Facture réglée par chèque.',
        pieces: [
          { designation: 'Main d\'œuvre — intervention urgente (1h30)', quantite: 1.5, prixUnitaireHT: 55, montant: 82.50 },
          { designation: 'Siphon PVC double bac', quantite: 1, prixUnitaireHT: 18, montant: 18 },
          { designation: 'Flexible alimentation inox 50cm (x2)', quantite: 2, prixUnitaireHT: 12, montant: 24 },
          { designation: 'Joint fibre 20/27 (lot)', quantite: 1, prixUnitaireHT: 3.50, montant: 3.50 },
          { designation: 'Déplacement Paris 16e', quantite: 1, prixUnitaireHT: 35, montant: 35 }
        ],
        totalHT: 163,
        totalTVA: 32.60,
        totalTTC: 195.60,
        photos: []
      },
      {
        id: Utils.generateUUID(),
        numero: 'INT-' + now.getFullYear() + '-00003',
        type: 'climatisation',
        technicienNom: 'Jean Dupont',
        date: dateRelative(3, 10),
        statut: 'envoye',
        dateCreation: dateRelative(7, 9),
        dateModification: dateRelative(5, 11),
        dateIntervention: dateRelative(3, 10),
        heuresMainOeuvre: 2,
        tauxHoraire: 45,
        client: {
          nom: 'Leblanc',
          prenom: 'Sophie',
          telephone: '06 45 67 89 01',
          email: 'sophie.leblanc@free.fr',
          adresse: '8 boulevard de la Saussaye',
          codePostal: '92200',
          ville: 'Neuilly-sur-Seine'
        },
        constat: 'Mise en service et vérification du système de climatisation réversible '
          + 'Daikin FTXM35 installé en salon. Contrôle de la pression du circuit frigorifique, '
          + 'nettoyage des filtres, test des modes chaud et froid.',
        travauxEffectues: 'Système fonctionnel. Filtres très encrassés — nettoyage effectué. '
          + 'Conseil au client : nettoyer les filtres tous les 3 mois.',
        pieces: [
          { designation: 'Mise en service climatisation réversible', quantite: 1, prixUnitaireHT: 150, montant: 150 },
          { designation: 'Nettoyage filtres et unité intérieure', quantite: 1, prixUnitaireHT: 45, montant: 45 },
          { designation: 'Déplacement zone Neuilly', quantite: 1, prixUnitaireHT: 30, montant: 30 }
        ],
        totalHT: 225,
        totalTVA: 45,
        totalTTC: 270,
        photos: []
      },
      {
        id: Utils.generateUUID(),
        numero: 'INT-' + now.getFullYear() + '-00004',
        type: 'plomberie_debouchage',
        technicienNom: 'Jean Dupont',
        date: dateRelative(2, 15),
        statut: 'brouillon',
        dateCreation: dateRelative(2, 15),
        dateModification: dateRelative(2, 15),
        dateIntervention: null,
        heuresMainOeuvre: 1,
        tauxHoraire: 45,
        client: {
          nom: 'Nguyen',
          prenom: 'Thierry',
          telephone: '06 23 45 67 89',
          email: '',
          adresse: '156 avenue de Villiers',
          codePostal: '75017',
          ville: 'Paris'
        },
        constat: 'Débouchage de la canalisation principale des eaux usées. Le client signale '
          + 'des remontées dans la douche et le lavabo de la salle de bain. '
          + 'Diagnostic à effectuer, possible utilisation du furet mécanique ou hydrocurage.',
        travauxEffectues: '',
        pieces: [
          { designation: 'Diagnostic canalisation (forfait)', quantite: 1, prixUnitaireHT: 60, montant: 60 },
          { designation: 'Débouchage furet mécanique', quantite: 1, prixUnitaireHT: 120, montant: 120 },
          { designation: 'Déplacement Paris 17e', quantite: 1, prixUnitaireHT: 35, montant: 35 }
        ],
        totalHT: 215,
        totalTVA: 43,
        totalTTC: 258,
        photos: []
      },
      {
        id: Utils.generateUUID(),
        numero: 'INT-' + now.getFullYear() + '-00005',
        type: 'chauffage_remplacement',
        technicienNom: 'Jean Dupont',
        date: dateRelative(6, 8),
        statut: 'approuve',
        dateCreation: dateRelative(20, 10),
        dateModification: dateRelative(5, 17),
        dateIntervention: dateRelative(6, 8),
        heuresMainOeuvre: 16,
        tauxHoraire: 45,
        client: {
          nom: 'Bernard',
          prenom: 'François',
          telephone: '+33 6 78 90 12 34',
          email: 'f.bernard@wanadoo.fr',
          adresse: '3 rue Perronet',
          codePostal: '92200',
          ville: 'Neuilly-sur-Seine'
        },
        constat: 'Remplacement d\'une chaudière gaz ancienne (Elm Leblanc, 25 ans) par une chaudière '
          + 'à condensation Viessmann Vitodens 200-W. Dépose de l\'ancien appareil, '
          + 'raccordements hydrauliques et gaz, mise en service et réglage.',
        travauxEffectues: 'Installation réalisée sur deux jours. Le client a conservé l\'ancien thermostat '
          + 'filaire qui est compatible. Certificat de conformité gaz remis.',
        pieces: [
          { designation: 'Chaudière Viessmann Vitodens 200-W (fourniture)', quantite: 1, prixUnitaireHT: 3200, montant: 3200 },
          { designation: 'Dépose ancienne chaudière et évacuation', quantite: 1, prixUnitaireHT: 250, montant: 250 },
          { designation: 'Main d\'œuvre installation (2 jours, 2 tech.)', quantite: 2, prixUnitaireHT: 480, montant: 960 },
          { designation: 'Kit raccordement hydraulique et gaz', quantite: 1, prixUnitaireHT: 185, montant: 185 },
          { designation: 'Mise en service et réglage', quantite: 1, prixUnitaireHT: 150, montant: 150 },
          { designation: 'Déplacement (2 allers-retours)', quantite: 2, prixUnitaireHT: 30, montant: 60 }
        ],
        totalHT: 4805,
        totalTVA: 961,
        totalTTC: 5766,
        photos: []
      }
    ];

    // Enregistrer les interventions
    Storage.set('interventions', demoInterventions);

    // Initialiser le compteur en conséquence
    var counters = {};
    counters['INT_' + now.getFullYear()] = 5;
    Storage.set('counters', counters);

    console.info('[Storage] Données de démonstration créées : 5 interventions.');
  }
};
