# C.O.N.N.E.C.T 2027

Site statique en HTML, CSS et JavaScript.

## Lancer le site
1. Décompressez le dossier.
2. Ouvrez le dossier dans Visual Studio Code.
3. Installez l'extension Live Server.
4. Faites un clic droit sur `index.html`, puis choisissez `Open with Live Server`.

Vous pouvez aussi ouvrir directement `index.html` dans un navigateur.

## Fichiers
- `index.html` : structure et contenu du site.
- `style.css` : design responsive.
- `app.js` : calendrier interactif et stockage local des événements.

## Ajouter une activité
Allez à la section « Gestion des activités » sur le site et remplissez le formulaire. Vous pouvez aussi utiliser la console du navigateur (F12) :

```js
addConnectEvent({
  title: "Quiz Time",
  date: "2027-02-12",
  time: "15:00",
  place: "Espace des Filles",
  category: "culture",
  description: "Concours de culture générale."
});
```

Catégories autorisées : `sport`, `culture`, `community`, `formation`.

Pour voir les activités : `getConnectEvents()`

Pour supprimer une activité par son identifiant :
`deleteConnectEvent("IDENTIFIANT")`

## Limite importante
Le stockage est local au navigateur. Les événements ne sont pas automatiquement partagés entre les membres du comité ou les visiteurs. Il faudra ajouter une base de données et une authentification côté serveur pour un vrai espace d'administration partagé et sécurisé.
