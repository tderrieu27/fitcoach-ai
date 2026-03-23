# ⚡ FitCoach AI — Guide de déploiement

## 🚀 Mise en ligne en 10 minutes sur Vercel (GRATUIT)

### Étape 1 — Prépare ton ordinateur
Installe Node.js si ce n'est pas fait : https://nodejs.org (prends la version LTS)

### Étape 2 — Prépare le projet
```bash
# Ouvre le terminal dans ce dossier, puis :
npm install
```

### Étape 3 — Crée un compte GitHub (gratuit)
1. Va sur https://github.com
2. Crée un compte
3. Crée un nouveau repository nommé "fitcoach-ai"
4. Upload tous les fichiers de ce dossier dedans

### Étape 4 — Déploie sur Vercel (gratuit)
1. Va sur https://vercel.com
2. Clique "Sign up" → connecte-toi avec GitHub
3. Clique "New Project"
4. Sélectionne ton repo "fitcoach-ai"
5. Vercel détecte automatiquement React → clique "Deploy"
6. ⏳ Attends 2 minutes...
7. 🎉 Ton app est en ligne sur une URL comme : fitcoach-ai.vercel.app

### Étape 5 — Ajouter un vrai domaine (optionnel, ~10€/an)
1. Achète un domaine sur https://namecheap.com (ex: fitcoachai.fr)
2. Dans Vercel → Settings → Domains → ajoute ton domaine
3. Suis les instructions DNS (5 minutes)

---

## ⚠️ Avant de déployer : Storage
L'app utilise `window.storage` (API Claude). En production, importe le polyfill dans `src/index.js` :

```js
import './storage-polyfill'; // Ajoute cette ligne en PREMIER
import React from 'react';
// ...
```

---

## 📊 Suivi des visiteurs (gratuit)
Ajoute Google Analytics ou Vercel Analytics pour voir combien de personnes utilisent ton app.

---

## 💰 Prochaine étape : Monétiser
Une fois en ligne, intègre Stripe pour les paiements :
- https://stripe.com (pas de frais mensuels, seulement 1.4% + 0.25€ par transaction)
- Plan suggéré : 9,99€/mois ou 69,99€/an

---

## 🆘 Aide
Des questions ? Retourne sur Claude et demande-lui !
