# Sportify Shop

Site web de vente d'accessoires de sport (thème rose, noir et blanc).

## Technologies

| Partie | Technologie |
|---|---|
| Frontend | Angular, SCSS |
| Backend | Spring Boot (API REST), authentification JWT |
| Base de données | PostgreSQL |

## Structure

```
sportify-shop/
├── frontend/          Application Angular
└── sportify-backend/  API Spring Boot
```

## API

| Chemin | Rôle |
|---|---|
| `/api` | Authentification |
| `/api/products` | Produits |
| `/api/categories` | Catégories |
| `/api/orders` | Commandes |
| `/api/chat` | Chatbot conseiller |

## Installation

### Prérequis
- Node.js et Angular CLI
- JDK
- PostgreSQL

### 1. Base de données
```sql
CREATE DATABASE sportify;
```

### 2. Backend
Configurer la connexion à la base et le secret JWT dans `src/main/resources/application.properties`, puis lancer l'application depuis IntelliJ IDEA.

L'API démarre sur `http://localhost:8085`.

> Ne jamais publier de mot de passe ni de secret JWT sur GitHub.

### 3. Frontend
```bash
cd frontend
npm install
ng serve
```

Le site est disponible sur `http://localhost:4200`. Les requêtes `/api` sont redirigées vers le backend par `proxy.conf.json`.

## Partager le site temporairement

Avec le backend et le frontend lancés :
```bash
cloudflared tunnel --url http://localhost:4200
```

L'adresse `https://....trycloudflare.com` affichée change à chaque relance. Le PC doit rester allumé.

## À venir
- Validation côté serveur
- Page détail de commande pour l'administrateur
- Descriptions de produits générées
- Analyse des ventes dans le tableau de bord
- Chatbot avec un modèle local (Ollama)
- Hébergement en ligne

## Auteur
Islem Bouchoucha : [github.com/islemBouchoucha](https://github.com/islemBouchoucha)
