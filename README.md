# ✂️ Salonify Manouba - L'Excellence de la Coiffure à La Manouba

[![Salonify Manouba Preview](preview.png)](https://salonify-manouba.netlify.app)

**Salonify Manouba** est une application web moderne et élégante conçue pour un salon de coiffure de prestige situé à La Manouba, Tunisie. Alliant tradition et modernité, cette plateforme offre une expérience utilisateur fluide pour découvrir les services, réserver des séances et interagir avec un assistant virtuel intelligent.

🔗 **Lien du site en direct** : [https://salonify-manouba.netlify.app](https://salonify-manouba.netlify.app)

---

## ✨ Fonctionnalités Clés

- **🤖 Assistant Virtuel IA** : Un chatbot intelligent propulsé par **Google Gemini AI** qui répond aux questions des clients sur les tarifs, les horaires et les services en temps réel.
- **📅 Système de Réservation Intuitif** : Un formulaire de réservation étape par étape permettant de choisir un service, une date et une heure, avec une confirmation directe via **WhatsApp**.
- **💇‍♂️ Catalogue de Services** : Présentation détaillée des prestations (Coupe Homme, Brushing, Coupe Enfant, Kératine) avec tarifs transparents.
- **📍 Localisation Interactive** : Intégration de **Google Maps** pour situer facilement le salon à La Manouba.
- **📱 Design Responsive** : Une interface moderne, sombre et élégante, optimisée pour tous les appareils (Mobile, Tablette, Desktop) avec des animations fluides via **Motion**.

---

## 🛠️ Technologies Utilisées

- **Frontend** : [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Styling** : [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations** : [Motion](https://motion.dev/) (Framer Motion)
- **IA** : [Google Gemini API](https://ai.google.dev/) (@google/genai)
- **Icônes** : [Lucide React](https://lucide.dev/)
- **Build Tool** : [Vite](https://vitejs.dev/)

---

## 🚀 Installation Locale

Suivez ces étapes pour lancer le projet sur votre machine :

1. **Cloner le dépôt** :
   ```bash
   git clone https://github.com/VOTRE_NOM/salonify-manouba.git
   cd salonify-manouba
   ```

2. **Installer les dépendances** :
   ```bash
   npm install
   ```

3. **Configuration des variables d'environnement** :
   Créez un fichier `.env` à la racine du projet et ajoutez votre clé API Gemini :
   ```env
   GEMINI_API_KEY=VOTRE_CLE_API_GEMINI
   ```
   *(Optionnel : Ajoutez `GOOGLE_MAPS_PLATFORM_KEY` pour la carte)*

4. **Lancer l'application** :
   ```bash
   npm run dev
   ```
   L'application sera disponible sur `http://localhost:3000`.

---

## 📖 Structure du Projet

- `/src/components` : Composants UI réutilisables (ChatBot, Booking, Navbar, etc.).
- `/src/App.tsx` : Point d'entrée principal et mise en page.
- `/src/index.css` : Configuration globale de Tailwind CSS.
- `vite.config.ts` : Configuration de l'environnement et de la compilation.

---

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une *Issue* ou à soumettre une *Pull Request* pour améliorer ce projet.

---

## 📄 Licence

Ce projet est sous licence MIT. Libre à vous de l'utiliser et de l'adapter.

---

*Développé avec ❤️ pour Salonify Manouba.*
