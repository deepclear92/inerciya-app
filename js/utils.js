/**
 * @file utils.js
 * @description Fonctions utilitaires globales de l'application INERCIYA.
 * Fournit des méthodes de formatage, de manipulation du DOM,
 * de navigation, de toasts et de modales.
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Objet global contenant toutes les fonctions utilitaires.
 * @global
 * @namespace Utils
 */
const Utils = {

  // =========================================================================
  //  Génération d'identifiants
  // =========================================================================

  /**
   * Génère un identifiant unique UUID v4.
   * Utilise crypto.randomUUID() si disponible, sinon un fallback compatible.
   * @returns {string} UUID au format xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
   */
  generateUUID() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    // Fallback pour les navigateurs plus anciens
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  },

  // =========================================================================
  //  Formatage
  // =========================================================================

  /**
   * Formate une date au format français.
   * @param {Date|string|number} date — La date à formater
   * @param {string} [format] — Si 'full', inclut l'heure et les minutes (ex. "31/03/2026 14:30")
   * @returns {string} Date formatée, ex. "31/03/2026" ou "31/03/2026 14:30"
   */
  formatDate(date, format) {
    const d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) return '';

    const jour = String(d.getDate()).padStart(2, '0');
    const mois = String(d.getMonth() + 1).padStart(2, '0');
    const annee = d.getFullYear();

    let result = jour + '/' + mois + '/' + annee;

    if (format === 'full') {
      const heures = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      result += ' ' + heures + ':' + minutes;
    }

    return result;
  },

  /**
   * Formate un montant en euros au format français.
   * @param {number} amount — Montant à formater
   * @returns {string} Montant formaté, ex. "1 234,56 €"
   */
  formatCurrency(amount) {
    if (typeof amount !== 'number' || isNaN(amount)) return '0,00 €';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  },

  /**
   * Formate un nombre au format français avec le nombre de décimales souhaité.
   * @param {number} n — Nombre à formater
   * @param {number} [decimals=2] — Nombre de décimales
   * @returns {string} Nombre formaté, ex. "1 234,56"
   */
  formatNumber(n, decimals) {
    const dec = typeof decimals === 'number' ? decimals : 2;
    if (typeof n !== 'number' || isNaN(n)) return '0';
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    }).format(n);
  },

  // =========================================================================
  //  Contrôle de flux
  // =========================================================================

  /**
   * Retarde l'exécution d'une fonction jusqu'à ce que l'utilisateur
   * arrête de l'appeler pendant un délai donné.
   * @param {Function} fn — Fonction à retarder
   * @param {number} [delay=300] — Délai en millisecondes
   * @returns {Function} Fonction « debouncée »
   */
  debounce(fn, delay) {
    const delai = typeof delay === 'number' ? delay : 300;
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delai);
    };
  },

  /**
   * Limite la fréquence d'exécution d'une fonction.
   * @param {Function} fn — Fonction à limiter
   * @param {number} limit — Intervalle minimum entre deux exécutions (ms)
   * @returns {Function} Fonction « throttlée »
   */
  throttle(fn, limit) {
    let inThrottle = false;
    let lastArgs = null;
    let lastContext = null;
    return function (...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => {
          inThrottle = false;
          if (lastArgs) {
            fn.apply(lastContext, lastArgs);
            lastArgs = null;
            lastContext = null;
          }
        }, limit);
      } else {
        lastArgs = args;
        lastContext = this;
      }
    };
  },

  // =========================================================================
  //  Notifications toast
  // =========================================================================

  /**
   * Affiche une notification toast en bas à droite de l'écran.
   * Le toast se retire automatiquement après la durée spécifiée.
   * @param {string} message — Texte du message
   * @param {('success'|'error'|'warning'|'info')} [type='info'] — Type de notification
   * @param {number} [duration=3000] — Durée d'affichage en millisecondes
   */
  showToast(message, type, duration) {
    const t = type || 'info';
    const dur = typeof duration === 'number' ? duration : 3000;

    // Couleurs de bordure selon le type
    const colors = {
      success: '#2ecc71',
      error: '#e74c3c',
      warning: '#f39c12',
      info: '#3498db'
    };

    // Icônes selon le type
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };

    // Créer le conteneur de toasts s'il n'existe pas
    let container = document.getElementById('inerciya-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'inerciya-toast-container';
      container.style.cssText =
        'position:fixed;bottom:20px;right:20px;z-index:10000;display:flex;flex-direction:column-reverse;gap:10px;pointer-events:none;';
      document.body.appendChild(container);
    }

    // Injecter le CSS d'animation une seule fois
    if (!document.getElementById('inerciya-toast-styles')) {
      const style = document.createElement('style');
      style.id = 'inerciya-toast-styles';
      style.textContent =
        '@keyframes inerciya-toast-in{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}' +
        '@keyframes inerciya-toast-out{from{transform:translateX(0);opacity:1}to{transform:translateX(120%);opacity:0}}';
      document.head.appendChild(style);
    }

    const toast = document.createElement('div');
    toast.className = 'inerciya-toast inerciya-toast-' + t;
    toast.style.cssText =
      'pointer-events:auto;background:#fff;color:#333;padding:14px 20px 14px 16px;' +
      'border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,0.15);' +
      'border-left:4px solid ' + (colors[t] || colors.info) + ';' +
      'font-family:inherit;font-size:14px;line-height:1.4;max-width:380px;' +
      'display:flex;align-items:center;gap:10px;' +
      'animation:inerciya-toast-in 0.3s ease forwards;';

    const iconSpan = document.createElement('span');
    iconSpan.textContent = icons[t] || icons.info;
    iconSpan.style.cssText = 'font-size:18px;flex-shrink:0;';

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    toast.appendChild(iconSpan);
    toast.appendChild(textSpan);
    container.appendChild(toast);

    // Suppression automatique
    setTimeout(() => {
      toast.style.animation = 'inerciya-toast-out 0.3s ease forwards';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, dur);
  },

  // =========================================================================
  //  Modales
  // =========================================================================

  /** Référence interne vers la modale active @private */
  _activeModal: null,

  /**
   * Affiche une modale avec le contenu HTML spécifié.
   * @param {string} content — Contenu HTML de la modale
   * @param {Object} [options={}] — Options de la modale
   * @param {string} [options.title] — Titre affiché en en-tête
   * @param {Function} [options.onClose] — Fonction de rappel appelée à la fermeture
   * @param {boolean} [options.closeOnOverlay=true] — Fermer en cliquant sur le fond
   * @returns {HTMLElement} L'élément modale créé
   */
  showModal(content, options) {
    const opts = options || {};
    const closeOnOverlay = opts.closeOnOverlay !== false;

    // Fermer une modale existante
    Utils.closeModal();

    // Injecter le CSS une seule fois
    if (!document.getElementById('inerciya-modal-styles')) {
      const style = document.createElement('style');
      style.id = 'inerciya-modal-styles';
      style.textContent =
        '.inerciya-modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.5);' +
        'display:flex;align-items:center;justify-content:center;z-index:9999;' +
        'animation:inerciya-modal-fade-in 0.2s ease;}' +
        '@keyframes inerciya-modal-fade-in{from{opacity:0}to{opacity:1}}' +
        '.inerciya-modal-box{background:#fff;border-radius:10px;box-shadow:0 8px 32px rgba(0,0,0,0.2);' +
        'max-width:520px;width:90%;max-height:80vh;overflow-y:auto;padding:0;' +
        'animation:inerciya-modal-slide-in 0.25s ease;}' +
        '@keyframes inerciya-modal-slide-in{from{transform:translateY(-30px);opacity:0}to{transform:translateY(0);opacity:1}}' +
        '.inerciya-modal-header{display:flex;align-items:center;justify-content:space-between;' +
        'padding:16px 20px;border-bottom:1px solid #eee;font-size:18px;font-weight:600;}' +
        '.inerciya-modal-close{background:none;border:none;font-size:22px;cursor:pointer;' +
        'color:#888;padding:4px 8px;border-radius:4px;}' +
        '.inerciya-modal-close:hover{background:#f0f0f0;color:#333;}' +
        '.inerciya-modal-body{padding:20px;}';
      document.head.appendChild(style);
    }

    // Overlay
    const overlay = document.createElement('div');
    overlay.className = 'inerciya-modal-overlay';
    if (closeOnOverlay) {
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) Utils.closeModal();
      });
    }

    // Boîte de dialogue
    const box = document.createElement('div');
    box.className = 'inerciya-modal-box';

    // En-tête (optionnel)
    if (opts.title) {
      const header = document.createElement('div');
      header.className = 'inerciya-modal-header';

      const titleEl = document.createElement('span');
      titleEl.textContent = opts.title;

      const closeBtn = document.createElement('button');
      closeBtn.className = 'inerciya-modal-close';
      closeBtn.innerHTML = '&times;';
      closeBtn.setAttribute('aria-label', 'Fermer');
      closeBtn.addEventListener('click', function () {
        Utils.closeModal();
      });

      header.appendChild(titleEl);
      header.appendChild(closeBtn);
      box.appendChild(header);
    }

    // Corps
    const body = document.createElement('div');
    body.className = 'inerciya-modal-body';
    body.innerHTML = content;
    box.appendChild(body);

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    // Empêcher le défilement du body
    document.body.style.overflow = 'hidden';

    // Fermeture par touche Echap
    const escHandler = function (e) {
      if (e.key === 'Escape') Utils.closeModal();
    };
    document.addEventListener('keydown', escHandler);

    Utils._activeModal = { overlay: overlay, onClose: opts.onClose, escHandler: escHandler };

    return overlay;
  },

  /**
   * Ferme la modale actuellement active.
   */
  closeModal() {
    if (!Utils._activeModal) return;

    const modal = Utils._activeModal;
    if (modal.overlay && modal.overlay.parentNode) {
      modal.overlay.parentNode.removeChild(modal.overlay);
    }
    document.removeEventListener('keydown', modal.escHandler);
    document.body.style.overflow = '';

    if (typeof modal.onClose === 'function') {
      modal.onClose();
    }

    Utils._activeModal = null;
  },

  /**
   * Affiche une modale de confirmation avec les boutons « Confirmer » et « Annuler ».
   * @param {string} message — Message de confirmation
   * @returns {Promise<boolean>} Résolu avec true si confirmé, false sinon
   */
  confirmAction(message) {
    return new Promise(function (resolve) {
      const escapedMessage = Utils.sanitizeHTML(message);

      const content =
        '<p style="margin:0 0 24px 0;font-size:15px;color:#333;line-height:1.5;">' + escapedMessage + '</p>' +
        '<div style="display:flex;gap:12px;justify-content:flex-end;">' +
        '<button id="inerciya-confirm-cancel" style="padding:10px 20px;border:1px solid #ddd;' +
        'background:#f5f5f5;border-radius:6px;cursor:pointer;font-size:14px;">Annuler</button>' +
        '<button id="inerciya-confirm-ok" style="padding:10px 20px;border:none;' +
        'background:#3498db;color:#fff;border-radius:6px;cursor:pointer;font-size:14px;">Confirmer</button>' +
        '</div>';

      const modal = Utils.showModal(content, {
        title: 'Confirmation',
        closeOnOverlay: false,
        onClose: function () {
          resolve(false);
        }
      });

      // Écouter les clics après insertion dans le DOM
      const cancelBtn = document.getElementById('inerciya-confirm-cancel');
      const okBtn = document.getElementById('inerciya-confirm-ok');

      if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
          Utils._activeModal.onClose = null; // Éviter le double resolve
          Utils.closeModal();
          resolve(false);
        });
      }

      if (okBtn) {
        okBtn.addEventListener('click', function () {
          Utils._activeModal.onClose = null;
          Utils.closeModal();
          resolve(true);
        });
      }
    });
  },

  // =========================================================================
  //  Manipulation de chaînes
  // =========================================================================

  /**
   * Échappe les caractères HTML dangereux pour prévenir les injections XSS.
   * @param {string} str — Chaîne à assainir
   * @returns {string} Chaîne échappée
   */
  sanitizeHTML(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  },

  /**
   * Tronque une chaîne à la longueur maximale spécifiée et ajoute "...".
   * @param {string} str — Chaîne à tronquer
   * @param {number} [maxLength=50] — Longueur maximale
   * @returns {string} Chaîne tronquée
   */
  truncate(str, maxLength) {
    const max = typeof maxLength === 'number' ? maxLength : 50;
    if (typeof str !== 'string') return '';
    if (str.length <= max) return str;
    return str.substring(0, max) + '...';
  },

  /**
   * Met en majuscule la première lettre d'une chaîne.
   * @param {string} str — Chaîne à transformer
   * @returns {string} Chaîne avec première lettre en majuscule
   */
  capitalizeFirst(str) {
    if (typeof str !== 'string' || str.length === 0) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  },

  // =========================================================================
  //  Réseau et navigation
  // =========================================================================

  /**
   * Vérifie si le navigateur est actuellement en ligne.
   * @returns {boolean} true si en ligne
   */
  isOnline() {
    return navigator.onLine;
  },

  /**
   * Fait défiler la page jusqu'à l'élément ciblé avec un défilement fluide.
   * @param {string} selector — Sélecteur CSS de l'élément cible
   */
  scrollToElement(selector) {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  },

  /**
   * Analyse le hash de l'URL pour en extraire le chemin et les paramètres.
   * Exemple : "#/technicien/edit/abc" donne { path: '/technicien/edit', params: { id: 'abc' } }
   * @returns {{ path: string, params: Object }} Objet contenant le chemin et les paramètres
   */
  parseRoute() {
    const hash = window.location.hash || '#/';
    const raw = hash.substring(1); // Enlever le #
    const parts = raw.split('/').filter(function (p) { return p !== ''; });

    // Par défaut, le chemin est la racine
    if (parts.length === 0) {
      return { path: '/', params: {} };
    }

    // Construire le chemin et extraire les paramètres
    // Convention : les deux (ou un) premiers segments forment le chemin,
    // les segments suivants sont des paramètres positionnels.
    // On détecte un paramètre quand le segment ressemble à un UUID ou un identifiant.
    const params = {};
    const pathParts = [];

    // Stratégie : les segments qui ne sont pas des identifiants font partie du chemin
    // Le dernier segment d'un chemin de type /section/action/id est considéré comme paramètre
    // si le chemin comporte au moins 2 segments « textuels » avant lui.
    for (let i = 0; i < parts.length; i++) {
      // Si on a déjà 2 segments de chemin et qu'il reste des éléments, ce sont des paramètres
      if (pathParts.length >= 2 && i >= 2) {
        // Premier paramètre supplémentaire → id
        if (!params.id) {
          params.id = parts[i];
        } else {
          params['param' + (i - 2)] = parts[i];
        }
      } else {
        pathParts.push(parts[i]);
      }
    }

    const path = '/' + pathParts.join('/');

    return { path: path, params: params };
  }
};
