/**
 * @file signature.js
 * @description Module de gestion de la signature numerique pour l'application INERCIYA.
 * Encapsule l'utilisation de la bibliotheque SignaturePad sur un element canvas,
 * avec prise en charge du redimensionnement Retina et des operations de sauvegarde.
 * @requires SignaturePad (bibliotheque externe)
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Module global de gestion de la signature.
 * @global
 * @namespace Signature
 */
const Signature = (function () {
  'use strict';

  /** @type {HTMLCanvasElement|null} Reference au canvas actif */
  var _canvas = null;

  /** @type {SignaturePad|null} Instance de SignaturePad */
  var _signaturePad = null;

  /* ------------------------------------------------------------------ */
  /*  Methodes publiques                                                */
  /* ------------------------------------------------------------------ */

  /**
   * Initialise le pad de signature sur un element canvas.
   * Configure la couleur d'arriere-plan (blanc), la couleur du trait (noir)
   * et les epaisseurs minimale et maximale. Appelle {@link resizeCanvas}
   * pour la prise en charge Retina.
   *
   * @param {string} canvasId — Identifiant de l'element `<canvas>` dans le DOM.
   * @returns {boolean} `true` si l'initialisation a reussi.
   * @throws {Error} Si le canvas n'est pas trouve ou si SignaturePad n'est pas disponible.
   */
  function init(canvasId) {
    if (typeof SignaturePad === 'undefined') {
      console.error('[Signature] La bibliotheque SignaturePad n\'est pas chargee.');
      return false;
    }

    _canvas = document.getElementById(canvasId);
    if (!_canvas) {
      console.error('[Signature] Canvas introuvable : #' + canvasId);
      return false;
    }

    /* Nettoyage prealable si une instance existe deja */
    if (_signaturePad) {
      destroy();
    }

    _signaturePad = new SignaturePad(_canvas, {
      backgroundColor: 'rgb(255, 255, 255)',
      penColor: 'rgb(0, 0, 0)',
      minWidth: 1,
      maxWidth: 3
    });

    resizeCanvas();

    /* Ecoute du redimensionnement de la fenetre */
    window.addEventListener('resize', _handleResize);

    return true;
  }

  /**
   * Efface le contenu du pad de signature.
   */
  function clear() {
    if (_signaturePad) {
      _signaturePad.clear();
    }
  }

  /**
   * Verifie si le pad de signature est vide.
   * @returns {boolean} `true` si aucun trait n'a ete dessine.
   */
  function isEmpty() {
    if (!_signaturePad) return true;
    return _signaturePad.isEmpty();
  }

  /**
   * Sauvegarde la signature sous forme d'image PNG en base64.
   * @returns {string|null} Chaine base64 data-URL de la signature ou `null` si le pad est vide.
   */
  function save() {
    if (!_signaturePad || _signaturePad.isEmpty()) {
      console.warn('[Signature] Le pad est vide, rien a sauvegarder.');
      return null;
    }

    return _signaturePad.toDataURL('image/png');
  }

  /**
   * Detruit l'instance de SignaturePad et supprime les ecouteurs d'evenements.
   */
  function destroy() {
    window.removeEventListener('resize', _handleResize);

    if (_signaturePad) {
      _signaturePad.off();
      _signaturePad = null;
    }

    _canvas = null;
  }

  /**
   * Ajuste les dimensions du canvas pour correspondre a sa taille CSS
   * multipliee par le `devicePixelRatio` (prise en charge Retina).
   * Restaure le contenu existant apres le redimensionnement.
   */
  function resizeCanvas() {
    if (!_canvas || !_signaturePad) return;

    var ratio = Math.max(window.devicePixelRatio || 1, 1);
    var rect = _canvas.getBoundingClientRect();

    /* Sauvegarde du contenu actuel si non vide */
    var data = null;
    if (!_signaturePad.isEmpty()) {
      data = _signaturePad.toData();
    }

    _canvas.width = rect.width * ratio;
    _canvas.height = rect.height * ratio;

    var ctx = _canvas.getContext('2d');
    ctx.scale(ratio, ratio);

    /* Remplissage de fond blanc */
    ctx.fillStyle = 'rgb(255, 255, 255)';
    ctx.fillRect(0, 0, _canvas.width, _canvas.height);

    _signaturePad.clear();

    /* Restauration du contenu si disponible */
    if (data) {
      _signaturePad.fromData(data);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Gestionnaires internes                                            */
  /* ------------------------------------------------------------------ */

  /**
   * Gestionnaire interne de redimensionnement de la fenetre.
   * Utilise un debounce simple pour eviter les appels excessifs.
   * @private
   */
  var _resizeTimeout = null;

  /**
   * @private
   */
  function _handleResize() {
    clearTimeout(_resizeTimeout);
    _resizeTimeout = setTimeout(function () {
      resizeCanvas();
    }, 150);
  }

  /* ------------------------------------------------------------------ */
  /*  API publique                                                      */
  /* ------------------------------------------------------------------ */

  return {
    init: init,
    clear: clear,
    isEmpty: isEmpty,
    save: save,
    destroy: destroy,
    resizeCanvas: resizeCanvas
  };
})();
