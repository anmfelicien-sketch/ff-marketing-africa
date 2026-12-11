# FF MARKETING AFRICA

Marketplace responsive de comptes Free Fire, en français.

## Fonctionnalités de cette première version
- Marché avec recherche texte et filtres Prime 1 à 8 + prix maximum.
- Publication d'annonces de comptes.
- Demandes de comptes avec Prime, budget, pays et contact.
- Profil vendeur personnalisable : nom, pays, présentation, WhatsApp et moyens de paiement.
- Messagerie de démonstration.
- Interface de demande d'autorisation de notifications du navigateur.
- Données conservées localement dans le navigateur via localStorage.

## Démarrer
```bash
npm install
npm run dev
```

Pour produire le site :
```bash
npm run build
```

## À configurer avant une vraie mise en production
Cette version est un prototype frontend. Les données ne sont pas encore partagées entre utilisateurs et ne sont pas enregistrées dans une base centrale.
1. Ajouter Supabase (ou un backend équivalent) pour comptes utilisateurs, annonces, demandes et messagerie privée.
2. Configurer Google OAuth avec les identifiants du propriétaire et les URL de redirection.
3. Ajouter un service worker, des clés VAPID et un serveur d'envoi Web Push. Le simple consentement navigateur ne suffit pas à envoyer des notifications à tous les appareils.
4. Héberger le site en HTTPS et tester sur Android.
5. Ajouter modération, signalement, règles anti-arnaque et vérification des transactions.

Ne jamais demander ni stocker les mots de passe Free Fire des vendeurs ou acheteurs. Les paiements doivent être vérifiés auprès du prestataire avant tout transfert de compte.
