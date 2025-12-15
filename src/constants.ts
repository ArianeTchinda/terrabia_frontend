// src/constants.ts

// Rôles de l'application
export const ROLES = {
  AGRICULTEUR: 'agriculteur', // Vendeur
  ACHETEUR: 'acheteur',       // Acheteur
  LIVREUR: 'livreur',         // Agent de livraison
  ADMIN: 'administrateur',    // Administrateur
  UNLOGGED: 'unlogged',       // Non connecté
};

// Définition des liens de navigation par rôle (pour la Sidebar)
export const getNavigationLinks = (role: string) => {
  switch (role) {
    case ROLES.AGRICULTEUR:
      return [
        { name: 'Mes Produits', path: '/vendeur/produits', icon: '🌽' },
        { name: 'Ajouter Produit', path: '/vendeur/ajouter-produit', icon: '➕' },
        { name: 'Messagerie', path: '/messages', icon: '💬' },
        { name: 'Profil', path: '/profil', icon: '👤' },
      ];
    case ROLES.ACHETEUR:
      return [
        { name: 'Accueil', path: '/accueil', icon: '🏠' },
        { name: 'Panier', path: '/panier', icon: '🛒' },
        { name: 'Messagerie', path: '/messages', icon: '💬' },
        { name: 'Profil', path: '/profil', icon: '👤' },
      ];
    case ROLES.LIVREUR:
      return [
        { name: 'Mes Livraisons', path: '/livreur/livraisons', icon: '🚚' },
        { name: 'Messagerie', path: '/messages', icon: '💬' },
        { name: 'Profil', path: '/profil', icon: '👤' },
      ];
    case ROLES.ADMIN:
      return [
        { name: 'Dashboard Admin', path: '/admin/dashboard', icon: '📊' },
        { name: 'Gestion Agriculteurs', path: '/admin/utilisateurs', icon: '👥' },
        { name: 'Messagerie', path: '/messages', icon: '💬' },
        { name: 'Profil', path: '/profil', icon: '👤' },
      ];
    default:
      return [];
  }
};