# FF MARKETING AFRICA

Marketplace responsive de comptes Free Fire, en français.

## Fonctionnalités présentes dans le prototype
- Marché avec recherche texte et filtres Prime 1 à 8 + prix maximum.
- Publication d'annonces et de demandes de comptes.
- Profil vendeur personnalisable : nom, pays, présentation, WhatsApp et moyens de paiement.
- Messagerie de démonstration.
- Bouton de connexion Google OAuth via Supabase Auth.
- Déconnexion et restauration de session.
- Données de démonstration conservées localement dans le navigateur.

## Démarrer en local
```bash
npm install
cp .env.example .env
npm run dev
```

## Activer réellement la connexion Google

### 1. Créer le projet Supabase
- Crée un projet sur https://supabase.com/dashboard.
- Dans Project Settings > API, récupère l'URL du projet et la clé publique anon/publishable.
- Renseigne-les dans les variables d'environnement du site :
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

### 2. Activer Google comme fournisseur
- Dans Supabase, ouvre Authentication > Providers > Google et active le fournisseur.
- Dans Google Cloud Console, crée un client OAuth de type Web.
- Copie le Client ID et le Client Secret Google dans les champs demandés par Supabase (ne les place jamais dans le code frontend).
- Dans Google Cloud, ajoute comme URI de redirection autorisée l'URL de callback affichée par Supabase, généralement `https://<PROJECT_REF>.supabase.co/auth/v1/callback`.

### 3. Configurer les URL de retour
- Dans Supabase Authentication > URL Configuration, configure l'URL du site déployé comme Site URL.
- Ajoute cette même origine à Redirect URLs. Pour le développement local, ajoute aussi `http://localhost:5173/**`.
- Déploie le site puis ajoute les deux variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans Vercel > Project Settings > Environment Variables.
- Redéploie après avoir enregistré les variables.

Le bouton Google démarre le flux OAuth et Supabase restaure la session après le retour sur le site. Tant que les identifiants du projet et le fournisseur Google ne sont pas configurés, le bouton affiche un message de configuration manquante.

## Construire
```bash
npm run build
```

## À terminer avant la mise en production
Cette version reste un prototype frontend. Les annonces, demandes et messages ne sont pas encore synchronisés entre les utilisateurs.
1. Connecter annonces, demandes et conversations à une base de données avec règles d'accès (RLS).
2. Ajouter une messagerie privée temps réel.
3. Ajouter un serveur Web Push, un service worker et des clés VAPID. La permission navigateur seule n'envoie pas les notifications.
4. Héberger en HTTPS, tester l'OAuth sur Android et ajouter les domaines de production autorisés.
5. Ajouter modération, signalement, règles anti-arnaque et vérification des transactions.

Ne jamais demander ni stocker les mots de passe Free Fire. Ne jamais exposer la clé Supabase service_role dans le frontend.
