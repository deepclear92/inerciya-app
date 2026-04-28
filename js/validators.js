/**
 * @file validators.js
 * @description Module de validation des formulaires de l'application INERCIYA.
 * Fournit des validateurs individuels et un système de validation automatique
 * basé sur les attributs data-validate des champs de formulaire.
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Objet global contenant toutes les fonctions de validation.
 * Chaque validateur renvoie un objet { valid: boolean, message: string }.
 * @global
 * @namespace Validators
 */
const Validators = {

  // =========================================================================
  //  Validateurs individuels
  // =========================================================================

  /**
   * Vérifie qu'une valeur est non vide après suppression des espaces.
   * @param {*} value — Valeur à vérifier
   * @param {string} [label='Ce champ'] — Libellé du champ pour le message d'erreur
   * @returns {{ valid: boolean, message: string }}
   */
  required(value, label) {
    const lbl = label || 'Ce champ';
    const val = value === null || value === undefined ? '' : String(value).trim();
    if (val.length === 0) {
      return { valid: false, message: lbl + ' est obligatoire.' };
    }
    return { valid: true, message: '' };
  },

  /**
   * Vérifie la longueur minimale d'une chaîne.
   * @param {*} value — Valeur à vérifier
   * @param {number} min — Longueur minimale requise
   * @param {string} [label='Ce champ'] — Libellé du champ
   * @returns {{ valid: boolean, message: string }}
   */
  minLength(value, min, label) {
    const lbl = label || 'Ce champ';
    const val = value === null || value === undefined ? '' : String(value);
    if (val.length < min) {
      return { valid: false, message: lbl + ' doit contenir au moins ' + min + ' caractères.' };
    }
    return { valid: true, message: '' };
  },

  /**
   * Vérifie la longueur maximale d'une chaîne.
   * @param {*} value — Valeur à vérifier
   * @param {number} max — Longueur maximale autorisée
   * @param {string} [label='Ce champ'] — Libellé du champ
   * @returns {{ valid: boolean, message: string }}
   */
  maxLength(value, max, label) {
    const lbl = label || 'Ce champ';
    const val = value === null || value === undefined ? '' : String(value);
    if (val.length > max) {
      return { valid: false, message: lbl + ' ne doit pas dépasser ' + max + ' caractères.' };
    }
    return { valid: true, message: '' };
  },

  /**
   * Valide une adresse e-mail. Un champ vide est considéré comme valide
   * (utiliser « required » en complément pour les champs obligatoires).
   * @param {string} value — Adresse e-mail à vérifier
   * @returns {{ valid: boolean, message: string }}
   */
  email(value) {
    const val = value === null || value === undefined ? '' : String(value).trim();
    if (val.length === 0) return { valid: true, message: '' };

    var regex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
    if (!regex.test(val)) {
      return { valid: false, message: 'Adresse e-mail invalide.' };
    }
    return { valid: true, message: '' };
  },

  /**
   * Valide un numéro de téléphone français.
   * Formats acceptés : 06, 07, 01-05, 09, +33, avec espaces, points ou tirets optionnels.
   * Un champ vide est considéré comme valide.
   * @param {string} value — Numéro de téléphone à vérifier
   * @returns {{ valid: boolean, message: string }}
   */
  phone(value) {
    const val = value === null || value === undefined ? '' : String(value).trim();
    if (val.length === 0) return { valid: true, message: '' };

    // Nettoyer : retirer espaces, points, tirets
    var cleaned = val.replace(/[\s.\-]/g, '');

    // Format +33 suivi de 9 chiffres (le premier chiffre après +33 ne doit pas être 0)
    var regexInternational = /^\+33[1-9][0-9]{8}$/;
    // Format 0X suivi de 8 chiffres
    var regexNational = /^0[1-9][0-9]{8}$/;

    if (!regexInternational.test(cleaned) && !regexNational.test(cleaned)) {
      return { valid: false, message: 'Numéro de téléphone invalide. Format attendu : 06 12 34 56 78 ou +33 6 12 34 56 78.' };
    }
    return { valid: true, message: '' };
  },

  /**
   * Valide un code postal français (exactement 5 chiffres).
   * @param {string} value — Code postal à vérifier
   * @returns {{ valid: boolean, message: string }}
   */
  codePostal(value) {
    const val = value === null || value === undefined ? '' : String(value).trim();
    if (val.length === 0) return { valid: true, message: '' };

    if (!/^[0-9]{5}$/.test(val)) {
      return { valid: false, message: 'Le code postal doit contenir exactement 5 chiffres.' };
    }
    return { valid: true, message: '' };
  },

  /**
   * Valide qu'une valeur est un nombre compris dans une plage optionnelle.
   * @param {*} value — Valeur à vérifier
   * @param {number} [min] — Valeur minimale (incluse)
   * @param {number} [max] — Valeur maximale (incluse)
   * @returns {{ valid: boolean, message: string }}
   */
  number(value, min, max) {
    const val = value === null || value === undefined ? '' : String(value).trim();
    if (val.length === 0) return { valid: true, message: '' };

    const num = Number(val.replace(',', '.'));
    if (isNaN(num)) {
      return { valid: false, message: 'Veuillez entrer un nombre valide.' };
    }
    if (typeof min === 'number' && num < min) {
      return { valid: false, message: 'La valeur doit être supérieure ou égale à ' + min + '.' };
    }
    if (typeof max === 'number' && num > max) {
      return { valid: false, message: 'La valeur doit être inférieure ou égale à ' + max + '.' };
    }
    return { valid: true, message: '' };
  },

  /**
   * Valide qu'une valeur est un nombre strictement positif (> 0).
   * @param {*} value — Valeur à vérifier
   * @returns {{ valid: boolean, message: string }}
   */
  positiveNumber(value) {
    const val = value === null || value === undefined ? '' : String(value).trim();
    if (val.length === 0) return { valid: true, message: '' };

    const num = Number(val.replace(',', '.'));
    if (isNaN(num) || num <= 0) {
      return { valid: false, message: 'Veuillez entrer un nombre positif.' };
    }
    return { valid: true, message: '' };
  },

  /**
   * Valide qu'une valeur représente une date valide.
   * @param {*} value — Valeur à vérifier
   * @returns {{ valid: boolean, message: string }}
   */
  date(value) {
    const val = value === null || value === undefined ? '' : String(value).trim();
    if (val.length === 0) return { valid: true, message: '' };

    // Essayer le format français JJ/MM/AAAA
    var frenchMatch = val.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (frenchMatch) {
      var d = new Date(frenchMatch[3] + '-' + frenchMatch[2] + '-' + frenchMatch[1]);
      if (!isNaN(d.getTime())) return { valid: true, message: '' };
    }

    // Essayer le format ISO ou natif
    var parsed = new Date(val);
    if (isNaN(parsed.getTime())) {
      return { valid: false, message: 'Date invalide.' };
    }
    return { valid: true, message: '' };
  },

  // =========================================================================
  //  Validation automatique de formulaire
  // =========================================================================

  /**
   * Valide tous les champs d'un formulaire possédant l'attribut data-validate.
   *
   * Format de l'attribut : règles séparées par des pipes, paramètres après deux-points.
   * Exemple : data-validate="required|minLength:3|maxLength:100"
   *
   * @param {HTMLFormElement} formElement — Le formulaire à valider
   * @returns {{ valid: boolean, errors: Array<{ field: HTMLElement, message: string }> }}
   */
  validateForm(formElement) {
    const errors = [];
    const fields = formElement.querySelectorAll('[data-validate]');

    fields.forEach(function (field) {
      const rules = field.getAttribute('data-validate');
      if (!rules) return;

      // Récupérer le libellé du champ
      var label = 'Ce champ';
      if (field.getAttribute('data-label')) {
        label = field.getAttribute('data-label');
      } else if (field.id) {
        var labelEl = formElement.querySelector('label[for="' + field.id + '"]');
        if (labelEl) label = labelEl.textContent.replace(/[*:]/g, '').trim();
      }

      // Valeur du champ
      var value = field.value;

      // Analyser et exécuter chaque règle
      var ruleList = rules.split('|');
      for (var i = 0; i < ruleList.length; i++) {
        var ruleParts = ruleList[i].trim().split(':');
        var ruleName = ruleParts[0];
        var ruleParam = ruleParts[1] !== undefined ? ruleParts[1] : undefined;
        var ruleParam2 = ruleParts[2] !== undefined ? ruleParts[2] : undefined;

        var result = null;

        switch (ruleName) {
          case 'required':
            result = Validators.required(value, label);
            break;
          case 'minLength':
            result = Validators.minLength(value, parseInt(ruleParam, 10), label);
            break;
          case 'maxLength':
            result = Validators.maxLength(value, parseInt(ruleParam, 10), label);
            break;
          case 'email':
            result = Validators.email(value);
            break;
          case 'phone':
            result = Validators.phone(value);
            break;
          case 'codePostal':
            result = Validators.codePostal(value);
            break;
          case 'number':
            result = Validators.number(
              value,
              ruleParam !== undefined ? parseFloat(ruleParam) : undefined,
              ruleParam2 !== undefined ? parseFloat(ruleParam2) : undefined
            );
            break;
          case 'positiveNumber':
            result = Validators.positiveNumber(value);
            break;
          case 'date':
            result = Validators.date(value);
            break;
          default:
            // Règle inconnue, ignorer
            break;
        }

        if (result && !result.valid) {
          errors.push({ field: field, message: result.message });
          break; // Arrêter à la première erreur pour ce champ
        }
      }
    });

    return {
      valid: errors.length === 0,
      errors: errors
    };
  },

  /**
   * Affiche les erreurs de validation sur les champs du formulaire.
   * Ajoute la classe .error sur le champ et insère un élément .error-message après lui.
   * @param {Array<{ field: HTMLElement, message: string }>} errors — Liste des erreurs
   */
  showErrors(errors) {
    if (!errors || errors.length === 0) return;

    // Injecter le CSS d'erreur une seule fois
    if (!document.getElementById('inerciya-validator-styles')) {
      var style = document.createElement('style');
      style.id = 'inerciya-validator-styles';
      style.textContent =
        '.error{border-color:#e74c3c !important;background-color:#fdf0ef !important;}' +
        '.error-message{color:#e74c3c;font-size:12px;margin-top:4px;display:block;}';
      document.head.appendChild(style);
    }

    errors.forEach(function (err) {
      // Ajouter la classe d'erreur
      err.field.classList.add('error');

      // Créer le message d'erreur s'il n'existe pas déjà
      var existingMsg = err.field.parentNode.querySelector('.error-message');
      if (existingMsg) {
        existingMsg.textContent = err.message;
      } else {
        var msgEl = document.createElement('span');
        msgEl.className = 'error-message';
        msgEl.textContent = err.message;
        err.field.parentNode.insertBefore(msgEl, err.field.nextSibling);
      }
    });

    // Faire défiler jusqu'au premier champ en erreur
    if (errors.length > 0 && errors[0].field) {
      errors[0].field.scrollIntoView({ behavior: 'smooth', block: 'center' });
      errors[0].field.focus();
    }
  },

  /**
   * Supprime tous les indicateurs d'erreur d'un formulaire.
   * Retire la classe .error des champs et supprime les éléments .error-message.
   * @param {HTMLFormElement} formElement — Le formulaire à nettoyer
   */
  clearErrors(formElement) {
    if (!formElement) return;

    // Retirer la classe .error de tous les champs
    var errorFields = formElement.querySelectorAll('.error');
    errorFields.forEach(function (field) {
      field.classList.remove('error');
    });

    // Supprimer tous les messages d'erreur
    var errorMessages = formElement.querySelectorAll('.error-message');
    errorMessages.forEach(function (msg) {
      msg.parentNode.removeChild(msg);
    });
  }
};
