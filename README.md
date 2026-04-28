# INERCIYA — Gestion des Interventions

Application web SPA (Single Page Application) en Vanilla JavaScript pour la gestion des interventions de maintenance, chauffage et plomberie d'INERCIYA (Neuilly-sur-Seine).

## 🚀 Démarrage rapide

L'application ne nécessite aucun build : ouvrez simplement `index.html` ou servez-la via un serveur HTTP statique.

```bash
# Avec Python
python3 -m http.server 8080

# Avec Node
npx serve .

# Puis ouvrir http://localhost:8080
```

## 👥 Profils utilisateurs

### Technicien
- Créer / modifier un rapport d'intervention
- Capturer jusqu'à 6 photos par intervention (compression auto)
- Recueillir la signature client (signature_pad)
- Sauvegarder en brouillon, envoyer par email
- Consulter l'historique de ses interventions

### Secrétaire
- Tableau de bord avec KPIs (total, en attente, traitées, CA TTC)
- Filtres : statut, période, type
- **Modifier** les rapports d'intervention
- **Générer** : Bon d'intervention (PDF 3 pages), Devis (PDF), Facture (PDF)
- **Envoyer** rapport / devis / facture par email
- Liste & gestion des **devis** (numéros séquentiels DEV-YYYY-NNNNN)
- Liste & gestion des **factures** (numéros séquentiels FAC-YYYY-NNNNN)

## 📁 Architecture

```
inerciya-app/
├── index.html              # Point d'entrée SPA
├── css/                    # Styles (variables, base, composants, etc.)
├── js/
│   ├── config.js           # INERCIYA_CONFIG (entreprise, EmailJS, TVA, types)
│   ├── utils.js            # Helpers (UUID, dates, monnaie, toasts...)
│   ├── validators.js       # Validation formulaires
│   ├── storage.js          # localStorage CRUD + numérotation séquentielle
│   ├── auth.js             # Sessions (24h)
│   ├── intervention.js     # Logique métier interventions + calculs
│   ├── photos.js           # Capture & compression photos
│   ├── signature.js        # Signature client (signature_pad)
│   ├── pdf.js              # Génération PDF (html2pdf.js)
│   ├── email.js            # EmailJS + mode démo
│   ├── templates.js        # Templates HTML (login, formulaires, dashboard...)
│   ├── dashboard.js        # Tableau de bord secrétaire
│   └── app.js              # Router SPA + init
└── assets/                 # Logos, polices
```

## ⚙️ Configuration

### Informations entreprise (`js/config.js`)

```javascript
company: {
  name: 'INERCIYA',
  address: '20 bis, rue Louis Philippe',
  zipCode: '92200',
  city: 'Neuilly-Sur-Seine',
  phone: '01 47 22 00 00',
  email: 'contact@inerciya.com',
  siret: '892 456 789 00012',
  tvaIntra: 'FR 12 892456789',
  iban: 'FR76 3000 4012 3456 7890 1234 567',
  bic: 'BNPAFRPP'
}
```

### EmailJS

Par défaut, l'application fonctionne en **mode démo** : les emails sont simulés et journalisés dans `localStorage` (`inerciya_email_log`).

Pour activer l'envoi réel :

1. Créer un compte sur [EmailJS](https://www.emailjs.com/)
2. Remplir `INERCIYA_CONFIG.emailjs` dans `js/config.js` :
   ```javascript
   emailjs: {
     serviceId: 'service_xxxxxx',
     templateId: 'template_xxxxxx',
     publicKey: 'votre_cle_publique',
     enabled: true
   }
   ```

### Paramètres métier

- **TVA** : 20 % (`tauxTVA`)
- **Taux horaire MO** : 45 €/h (`tauxHoraire`)
- **Validité devis** : 30 jours (`validiteDevisJours`)
- **Conditions paiement** : Net 30 jours
- **Photos max** : 6 par intervention, 1200 px de large, qualité 80 %

## 🗂️ Stockage

Toutes les données sont persistées en `localStorage` avec préfixe `inerciya_` :

| Clé | Contenu |
|---|---|
| `inerciya_interventions` | Tableau des interventions |
| `inerciya_devis` | Tableau des devis |
| `inerciya_factures` | Tableau des factures |
| `inerciya_counters` | Compteurs INT/DEV/FAC par année |
| `inerciya_email_log` | Historique des envois (mode démo) |
| `inerciya_role` + `inerciya_role_timestamp` | Session utilisateur (24h) |

## 🔄 Workflow type

1. **Technicien** crée une intervention sur site (mobile)
   → photos + signature client + sauvegarde
2. **Technicien** envoie le rapport par email à la secrétaire
3. **Secrétaire** ouvre le rapport, le modifie si besoin
4. **Secrétaire** crée un devis (pré-rempli depuis l'intervention) → PDF → email client
5. Après acceptation du devis : **Secrétaire** crée la facture → PDF → email client
6. L'intervention passe automatiquement au statut `facturé`

## 📊 Modèle de données

### Intervention
```javascript
{
  id, numero, date, type, statut: 'brouillon'|'envoye'|'approuve'|'facture',
  client: { nom, adresse, codePostal, ville, telephone, email },
  equipement: { type, marque, modele, numeroSerie },
  technicienNom, constat, travauxEffectues, travauxPrevoir,
  pieces: [{ designation, quantite, prixUnitaireHT, montantHT }],
  heuresMainOeuvre, tauxHoraire,
  photos: [{ id, dataUrl, label, type }],
  signature, signatureClient, signatureDate,
  totalHT, montantTVA, totalTTC
}
```

### Devis / Facture
```javascript
{
  id, numero, date, dateValidite (devis),
  interventionId, interventionNumero,
  client: { ... },
  description, conditions,
  pieces: [...], heuresMainOeuvre, tauxHoraire,
  totalHT, montantTVA, totalTTC,
  statut
}
```

## 🛠️ Stack technique

- **Vanilla JS** (ES2017+) — aucun framework, aucun build step
- **html2pdf.js** — génération PDF côté client
- **signature_pad** — signature tactile
- **EmailJS** — envoi d'emails (avec fallback démo)
- Stockage : **localStorage**
- Compatibilité : navigateurs modernes (Chrome, Firefox, Safari, Edge)

## 📄 Routes

| Route | Description |
|---|---|
| `#/login` | Sélection profil |
| `#/technicien/nouveau` | Nouveau rapport |
| `#/technicien/edit/:id` | Modifier rapport (technicien) |
| `#/technicien/photos/:id` | Gestion photos |
| `#/technicien/signature/:id` | Signature client |
| `#/technicien/historique` | Liste interventions |
| `#/secretaire/dashboard` | Tableau de bord |
| `#/secretaire/edit/:id` | Modifier rapport (secrétaire) |
| `#/secretaire/devis/:id` | Devis (à partir d'une intervention OU édition d'un devis existant) |
| `#/secretaire/facture/:id` | Facture (à partir d'une intervention OU édition d'une facture existante) |
| `#/secretaire/devis-list` | Liste des devis |
| `#/secretaire/factures-list` | Liste des factures |

## ✅ Tests effectués

- ✓ Tous les modules chargés sans erreur JS
- ✓ Toutes les 13 routes rendent correctement
- ✓ Création + sauvegarde d'une intervention par technicien
- ✓ Modification d'une intervention par secrétaire
- ✓ Création + sauvegarde + édition + suppression d'un devis
- ✓ Création d'une facture → marquage automatique de l'intervention en "facturé"
- ✓ Numérotation séquentielle persistante (INT, DEV, FAC)
- ✓ Génération PDF Bon d'intervention (~530 KB, 3 pages)
- ✓ Génération PDF Devis (~200-270 KB)
- ✓ Génération PDF Facture (~265 KB)
- ✓ Envoi email mode démo (journalisé dans `inerciya_email_log`)

## 📝 Données de démonstration

Au premier chargement, 5 interventions de démo sont injectées (clients fictifs Dupont, Martin, Leblanc, Nguyen, Bernard). Pour réinitialiser :

```javascript
Object.keys(localStorage).filter(k => k.startsWith('inerciya_')).forEach(k => localStorage.removeItem(k));
location.reload();
```

---

© 2026 INERCIYA — contact@inerciya.com
