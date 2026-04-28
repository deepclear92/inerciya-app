/**
 * @file auth.js
 * @description Module d'authentification et de gestion des roles pour l'application INERCIYA.
 * Gere la persistance du role utilisateur dans le localStorage, la verification
 * de l'expiration de session (24 h) et la deconnexion.
 * @requires INERCIYA_CONFIG
 * @requires Utils
 * @author INERCIYA
 * @version 1.0.0
 */

/**
 * Module global d'authentification.
 * Expose les methodes de lecture/ecriture du role, de verification de session
 * et de deconnexion.
 * @global
 * @namespace Auth
 */
const Auth = (function () {
  'use strict';

  /** @constant {string} Cle localStorage pour le role */
  const ROLE_KEY = 'inerciya_role';

  /** @constant {string} Cle localStorage pour l'horodatage de connexion */
  const ROLE_TIMESTAMP_KEY = 'inerciya_role_timestamp';

  /** @constant {number} Duree maximale de session en millisecondes (24 h) */
  const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

  /* ------------------------------------------------------------------ */
  /*  Methodes publiques                                                */
  /* ------------------------------------------------------------------ */

  /**
   * Recupere le role actuellement stocke dans le localStorage.
   * @returns {string|null} Le role enregistre ou `null` si aucun role n'existe.
   */
  function getRole() {
    try {
      return localStorage.getItem(ROLE_KEY) || null;
    } catch (e) {
      console.error('[Auth] Impossible de lire le role :', e);
      return null;
    }
  }

  /**
   * Enregistre un role dans le localStorage ainsi que l'horodatage courant.
   * @param {string} role — Le role a enregistrer (ex. 'admin', 'technicien').
   * @throws {Error} Si le role est vide ou non fourni.
   */
  function setRole(role) {
    if (!role || typeof role !== 'string') {
      throw new Error('[Auth] Le role doit etre une chaine non vide.');
    }

    try {
      localStorage.setItem(ROLE_KEY, role.trim());
      localStorage.setItem(ROLE_TIMESTAMP_KEY, Date.now().toString());
    } catch (e) {
      console.error('[Auth] Impossible d\'enregistrer le role :', e);
    }
  }

  /**
   * Verifie si la session a expire (plus de 24 h depuis la derniere connexion).
   * @returns {boolean} `true` si la session a expire ou si l'horodatage est absent.
   */
  function isExpired() {
    try {
      var timestamp = localStorage.getItem(ROLE_TIMESTAMP_KEY);
      if (!timestamp) {
        return true;
      }
      var elapsed = Date.now() - parseInt(timestamp, 10);
      return elapsed > SESSION_DURATION_MS;
    } catch (e) {
      console.error('[Auth] Impossible de verifier l\'expiration :', e);
      return true;
    }
  }

  /**
   * Verifie l'etat de l'authentification. Si aucun role n'est defini ou si la
   * session est expiree, redirige l'utilisateur vers la page de connexion (#/login).
   * @returns {boolean} `true` si l'utilisateur est authentifie et la session valide, `false` sinon.
   */
  function checkAuth() {
    var role = getRole();

    if (!role || isExpired()) {
      logout();
      return false;
    }

    return true;
  }

  /**
   * Deconnecte l'utilisateur : supprime le role et l'horodatage du localStorage,
   * puis redirige vers la page de connexion (#/login).
   */
  function logout() {
    try {
      localStorage.removeItem(ROLE_KEY);
      localStorage.removeItem(ROLE_TIMESTAMP_KEY);
    } catch (e) {
      console.error('[Auth] Erreur lors de la deconnexion :', e);
    }

    window.location.hash = '#/login';
  }

  /* ------------------------------------------------------------------ */
  /*  API publique                                                      */
  /* ------------------------------------------------------------------ */

  return {
    getRole: getRole,
    setRole: setRole,
    isExpired: isExpired,
    checkAuth: checkAuth,
    logout: logout
  };
})();
