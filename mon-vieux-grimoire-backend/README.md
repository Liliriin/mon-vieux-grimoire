# Mon Vieux Grimoire — Back-end

API REST Node.js / Express / MongoDB pour le site de notation de livres.

## Installation
1. Lancer le front (dépôt OpenClassrooms `P7-Dev-Web-livres`) : `npm install && npm start` → port 3000.
2. Dans ce dossier : `npm install`
3. Copier le .env des livrables dans le dossier
4. `npm start` → API sur http://localhost:4000

## Routes
| Méthode | Route | Auth | Rôle |
|---|---|---|---|
| POST | /api/auth/signup | non | Créer un compte `{email, password}` |
| POST | /api/auth/login | non | Connexion → `{userId, token}` |
| GET | /api/books | non | Tous les livres |
| GET | /api/books/bestrating | non | 3 livres les mieux notés |
| GET | /api/books/:id | non | Un livre |
| POST | /api/books | oui | Créer (multipart : `book` JSON + `image`) |
| PUT | /api/books/:id | oui | Modifier (propriétaire uniquement) |
| DELETE | /api/books/:id | oui | Supprimer (propriétaire uniquement) |
| POST | /api/books/:id/rating | oui | Noter `{userId, rating}` (une note par utilisateur) |
