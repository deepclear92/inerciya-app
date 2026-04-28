/**
 * @file photos.js
 * @description Module de gestion des photos pour l'application INERCIYA.
 * Permet la capture, la compression, l'ajout, la suppression et l'affichage
 * des photos associees a une intervention (maximum 6 par intervention).
 * @requires INERCIYA_CONFIG
 * @requires Utils
 * @requires Storage
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Module global de gestion des photos.
 * @global
 * @namespace Photos
 */
const Photos = (function () {
  'use strict';

  /** @constant {number} Nombre maximum de photos par intervention */
  var MAX_PHOTOS = (typeof INERCIYA_CONFIG !== 'undefined') ? INERCIYA_CONFIG.maxPhotos : 6;

  /** @constant {number} Largeur maximale par defaut en pixels */
  var DEFAULT_MAX_WIDTH = (typeof INERCIYA_CONFIG !== 'undefined') ? INERCIYA_CONFIG.photoMaxWidth : 1200;

  /** @constant {number} Qualite JPEG par defaut */
  var DEFAULT_QUALITY = (typeof INERCIYA_CONFIG !== 'undefined') ? INERCIYA_CONFIG.photoQuality : 0.8;

  /**
   * Types de photos disponibles.
   * @readonly
   * @enum {string}
   */
  var PHOTO_TYPES = {
    AVANT: 'avant',
    APRES: 'apres',
    DETAIL: 'detail',
    GENERAL: 'general'
  };

  /* ------------------------------------------------------------------ */
  /*  Methodes publiques                                                */
  /* ------------------------------------------------------------------ */

  /**
   * Capture une photo a partir d'un element `<input type="file">`.
   * Ecoute l'evenement `change` et lit le fichier selectionne en base64.
   *
   * @param {HTMLInputElement} inputElement — Element input de type file.
   * @returns {Promise<string>} Promesse resolue avec la chaine base64 de l'image.
   */
  function capturePhoto(inputElement) {
    return new Promise(function (resolve, reject) {
      if (!inputElement || inputElement.tagName !== 'INPUT') {
        reject(new Error('[Photos] Element input invalide.'));
        return;
      }

      /**
       * Gestionnaire de changement de fichier.
       * @param {Event} event
       * @private
       */
      function handleChange(event) {
        inputElement.removeEventListener('change', handleChange);

        var file = event.target.files && event.target.files[0];
        if (!file) {
          reject(new Error('[Photos] Aucun fichier selectionne.'));
          return;
        }

        if (!file.type.startsWith('image/')) {
          reject(new Error('[Photos] Le fichier selectionne n\'est pas une image.'));
          return;
        }

        var reader = new FileReader();

        reader.onload = function (e) {
          resolve(e.target.result);
        };

        reader.onerror = function () {
          reject(new Error('[Photos] Erreur lors de la lecture du fichier.'));
        };

        reader.readAsDataURL(file);
      }

      inputElement.addEventListener('change', handleChange);
      inputElement.click();
    });
  }

  /**
   * Compresse une image base64 en la redimensionnant et en la re-encodant en JPEG.
   *
   * @param {string} base64 — Chaine base64 de l'image source.
   * @param {number} [maxWidth=1200] — Largeur maximale en pixels.
   * @param {number} [quality=0.8] — Qualite JPEG (entre 0 et 1).
   * @returns {Promise<string>} Promesse resolue avec la chaine base64 JPEG compressee.
   */
  function compressImage(base64, maxWidth, quality) {
    maxWidth = maxWidth || DEFAULT_MAX_WIDTH;
    quality = (quality !== undefined && quality !== null) ? quality : DEFAULT_QUALITY;

    return new Promise(function (resolve, reject) {
      var img = new Image();

      img.onload = function () {
        try {
          var width = img.width;
          var height = img.height;

          /* Redimensionnement proportionnel si necessaire */
          if (width > maxWidth) {
            height = Math.round(height * (maxWidth / width));
            width = maxWidth;
          }

          var canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          var result = canvas.toDataURL('image/jpeg', quality);
          resolve(result);
        } catch (e) {
          reject(new Error('[Photos] Erreur lors de la compression : ' + e.message));
        }
      };

      img.onerror = function () {
        reject(new Error('[Photos] Impossible de charger l\'image pour la compression.'));
      };

      img.src = base64;
    });
  }

  /**
   * Ajoute une photo a une intervention.
   * Le nombre de photos est limite a {@link MAX_PHOTOS}.
   *
   * @param {string} interventionId — Identifiant de l'intervention.
   * @param {Object} photoData — Donnees de la photo.
   * @param {string} photoData.data — Image en base64.
   * @param {string} [photoData.label=''] — Libelle de la photo.
   * @param {string} [photoData.type='general'] — Type de photo (avant, apres, detail, general).
   * @param {number} [photoData.position] — Position dans la grille (0 a 5).
   * @returns {Object|null} L'objet photo ajoute ou `null` en cas d'erreur.
   */
  function addPhoto(interventionId, photoData) {
    if (!interventionId || !photoData || !photoData.data) {
      console.error('[Photos] Donnees insuffisantes pour ajouter une photo.');
      return null;
    }

    var intervention = Storage.getById('interventions', interventionId);
    if (!intervention) {
      console.error('[Photos] Intervention introuvable : ' + interventionId);
      return null;
    }

    var photos = intervention.photos || [];

    if (photos.length >= MAX_PHOTOS) {
      console.warn('[Photos] Nombre maximum de photos atteint (' + MAX_PHOTOS + ').');
      if (typeof Utils !== 'undefined' && Utils.showToast) {
        Utils.showToast('Nombre maximum de photos atteint (' + MAX_PHOTOS + ').', 'warning');
      }
      return null;
    }

    var photo = {
      id: (typeof Utils !== 'undefined' && Utils.generateId) ? Utils.generateId() : 'PHO-' + Date.now(),
      data: photoData.data,
      label: photoData.label || '',
      type: photoData.type || PHOTO_TYPES.GENERAL,
      position: (photoData.position !== undefined) ? photoData.position : photos.length,
      dateAjout: new Date().toISOString()
    };

    photos.push(photo);
    Storage.update('interventions', interventionId, { photos: photos });

    return photo;
  }

  /**
   * Supprime une photo d'une intervention.
   * @param {string} interventionId — Identifiant de l'intervention.
   * @param {string} photoId — Identifiant de la photo a supprimer.
   * @returns {boolean} `true` si la suppression a reussi.
   */
  function removePhoto(interventionId, photoId) {
    if (!interventionId || !photoId) return false;

    var intervention = Storage.getById('interventions', interventionId);
    if (!intervention) return false;

    var photos = intervention.photos || [];
    var filtered = photos.filter(function (p) {
      return p.id !== photoId;
    });

    if (filtered.length === photos.length) {
      console.warn('[Photos] Photo introuvable : ' + photoId);
      return false;
    }

    Storage.update('interventions', interventionId, { photos: filtered });
    return true;
  }

  /**
   * Recupere toutes les photos d'une intervention.
   * @param {string} interventionId — Identifiant de l'intervention.
   * @returns {Array<Object>} Tableau des photos.
   */
  function getPhotos(interventionId) {
    if (!interventionId) return [];

    var intervention = Storage.getById('interventions', interventionId);
    if (!intervention) return [];

    return intervention.photos || [];
  }

  /**
   * Genere le HTML d'une grille de photos 2x3.
   * En mode editable, chaque emplacement dispose d'un bouton de suppression
   * et d'un selecteur de libelle. Les emplacements vides affichent un
   * espace reserve en pointilles avec une icone appareil photo et le texte « Ajouter ».
   *
   * @param {Array<Object>} photos — Tableau de photos a afficher.
   * @param {boolean} [editable=false] — Si `true`, affiche les controles d'edition.
   * @returns {string} Chaine HTML de la grille.
   */
  function renderGrid(photos, editable) {
    editable = editable === true;
    photos = photos || [];

    var slots = [];
    var totalSlots = MAX_PHOTOS;

    for (var i = 0; i < totalSlots; i++) {
      var photo = photos[i] || null;
      var html = '';

      if (photo) {
        html += '<div class="photo-slot photo-slot--filled" data-photo-id="' + photo.id + '" data-position="' + i + '">';
        html += '  <img src="' + photo.data + '" alt="' + (photo.label || 'Photo ' + (i + 1)) + '" class="photo-slot__image" />';

        if (editable) {
          html += '  <button type="button" class="photo-slot__remove" data-action="remove-photo" data-photo-id="' + photo.id + '" title="Supprimer la photo">';
          html += '    <i class="fas fa-times"></i>';
          html += '  </button>';
          html += '  <select class="photo-slot__label" data-action="change-label" data-photo-id="' + photo.id + '">';
          html += '    <option value="avant"' + (photo.type === 'avant' ? ' selected' : '') + '>Avant</option>';
          html += '    <option value="apres"' + (photo.type === 'apres' ? ' selected' : '') + '>Apr\u00e8s</option>';
          html += '    <option value="detail"' + (photo.type === 'detail' ? ' selected' : '') + '>D\u00e9tail</option>';
          html += '    <option value="general"' + (photo.type === 'general' ? ' selected' : '') + '>G\u00e9n\u00e9ral</option>';
          html += '  </select>';
        } else {
          html += '  <span class="photo-slot__type-badge">' + (photo.type || 'general') + '</span>';
        }

        html += '</div>';
      } else {
        /* Emplacement vide */
        html += '<div class="photo-slot photo-slot--empty" data-position="' + i + '">';

        if (editable) {
          html += '  <button type="button" class="photo-slot__add" data-action="add-photo" data-position="' + i + '">';
          html += '    <i class="fas fa-camera"></i>';
          html += '    <span>Ajouter</span>';
          html += '  </button>';
        } else {
          html += '  <div class="photo-slot__placeholder">';
          html += '    <i class="fas fa-camera"></i>';
          html += '    <span>Ajouter</span>';
          html += '  </div>';
        }

        html += '</div>';
      }

      slots.push(html);
    }

    return '<div class="photos-grid">' + slots.join('') + '</div>';
  }

  /**
   * Filtre les photos par type.
   * @param {Array<Object>} photos — Tableau de photos.
   * @param {string} type — Type recherche ('avant', 'apres', 'detail', 'general').
   * @returns {Array<Object>} Photos du type demande.
   */
  function getPhotosByType(photos, type) {
    if (!Array.isArray(photos) || !type) return [];

    return photos.filter(function (p) {
      return p.type === type;
    });
  }

  /* ------------------------------------------------------------------ */
  /*  API publique                                                      */
  /* ------------------------------------------------------------------ */

  return {
    capturePhoto: capturePhoto,
    compressImage: compressImage,
    addPhoto: addPhoto,
    removePhoto: removePhoto,
    getPhotos: getPhotos,
    renderGrid: renderGrid,
    getPhotosByType: getPhotosByType,
    PHOTO_TYPES: PHOTO_TYPES
  };
})();
