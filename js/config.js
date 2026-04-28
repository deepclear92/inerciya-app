/**
 * @file config.js
 * @description Configuration globale de l'application INERCIYA.
 * Contient les informations de l'entreprise, les paramètres métier,
 * les réglages EmailJS et les constantes de l'application.
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Configuration globale de l'application INERCIYA.
 * Objet immuable contenant tous les paramètres nécessaires au fonctionnement de l'application.
 * @global
 * @readonly
 * @type {Object}
 */
const INERCIYA_CONFIG = {

  /**
   * Informations de l'entreprise
   * @type {Object}
   * @property {string} name — Raison sociale
   * @property {string} tagline — Slogan / activités principales
   * @property {string} address — Adresse postale
   * @property {string} zipCode — Code postal
   * @property {string} city — Ville
   * @property {string} phone — Numéro de téléphone
   * @property {string} email — Adresse e-mail de contact
   * @property {string} website — Site internet
   * @property {string} siret — Numéro SIRET
   * @property {string} iban — IBAN bancaire
   * @property {string} bic — Code BIC
   */
  company: {
    name: 'INERCIYA',
    tagline: 'Maintenance · Chauffage · Plomberie',
    address: '20 bis, rue Louis Philippe',
    zipCode: '92200',
    city: 'Neuilly-Sur-Seine',
    phone: '01 47 22 00 00',
    email: 'contact@inerciya.com',
    website: 'inerciya.com',
    siret: '892 456 789 00012',
    tvaIntra: 'FR 12 892456789',
    iban: 'FR76 3000 4012 3456 7890 1234 567',
    bic: 'BNPAFRPP',
    capital: '10 000 €',
    rcs: 'Nanterre B 892 456 789'
  },

  /**
   * Configuration du service EmailJS pour l'envoi de courriels
   * @type {Object}
   * @property {string} serviceId — Identifiant du service EmailJS
   * @property {string} templateId — Identifiant du modèle de courriel
   * @property {string} publicKey — Clé publique EmailJS
   */
  emailjs: {
    serviceId: 'service_inerciya',
    templateId: 'template_intervention',
    publicKey: 'demo_public_key',
    enabled: false  /* Mettre à true et remplir les vraies cles EmailJS pour activer l'envoi reel */
  },

  /**
   * Taux de TVA applicable (20 %)
   * @type {number}
   */
  tauxTVA: 0.20,

  /**
   * Taux horaire de main-d'œuvre en euros
   * @type {number}
   */
  tauxHoraire: 45,

  /**
   * Durée de validité d'un devis en jours
   * @type {number}
   */
  validiteDevisJours: 30,

  /**
   * Conditions de paiement par défaut
   * @type {string}
   */
  conditionsPaiement: 'Net 30 jours',

  /**
   * Types d'intervention disponibles
   * @type {Array<{value: string, label: string}>}
   */
  typesIntervention: [
    { value: 'chauffage_entretien', label: 'Chauffage — Entretien' },
    { value: 'chauffage_depannage', label: 'Chauffage — Dépannage' },
    { value: 'chauffage_remplacement', label: 'Chauffage — Remplacement' },
    { value: 'plomberie_fuite', label: 'Plomberie — Fuite' },
    { value: 'plomberie_debouchage', label: 'Plomberie — Débouchage' },
    { value: 'plomberie_installation', label: 'Plomberie — Installation' },
    { value: 'climatisation', label: 'Climatisation' },
    { value: 'vmc', label: 'VMC' },
    { value: 'autre', label: 'Autre' }
  ],

  /**
   * Nombre maximum de photos par intervention
   * @type {number}
   */
  maxPhotos: 6,

  /**
   * Taille maximale d'une photo en mégaoctets
   * @type {number}
   */
  maxPhotoSizeMB: 2,

  /**
   * Qualité de compression JPEG (0 à 1)
   * @type {number}
   */
  photoQuality: 0.8,

  /**
   * Largeur maximale d'une photo en pixels (redimensionnement automatique)
   * @type {number}
   */
  photoMaxWidth: 1200
};
