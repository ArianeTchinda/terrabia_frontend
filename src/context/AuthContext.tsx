import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
// Assurez-vous que les imports proviennent de votre fichier api.ts
import { authService, User, AuthResponse } from '../services/api'; 


export const ROLES = {
  ACHETEUR: 'Acheteur',
  AGRICULTEUR: 'Agriculteur',
  LIVREUR: 'Livreur',
  ADMIN: 'Administrateur',
  UNLOGGED: 'unlogged',
};

// Interface du contexte d'authentification
interface AuthContextType {
  userRole: string; 
  user: User | null;
  isAuthenticated: boolean; 
  loading: boolean; 
  setUserRole: (role: string) => void; 
  login: (credentials: any) => Promise<User>; 
  logout: () => void;
  refreshUser: (updatedUser: User) => void; // 🚨 NOUVELLE FONCTION POUR MISE À JOUR LOCALE
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); 

  // Valeurs calculées dynamiquement
  const userRole = user?.role.toLowerCase() || ROLES.UNLOGGED;
  const isAuthenticated = !!user; 

  // --- LOGIQUE D'ÉTAT ---

  // Fonction pour mettre à jour l'utilisateur dans l'état local (utilisé après le PATCH)
  const refreshUser = (updatedUser: User) => {
      setUser(updatedUser);
  };
  
  // Logique de déconnexion
  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_role_temp');
    setUser(null);
  }, []); // useCallback pour éviter les dépendances dans useEffect

  // 1. Persistance de Session (Vérification au rafraîchissement)
  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    
    if (token) {
        try {
            // Tente de récupérer les infos utilisateur (utilise GET /api/users/{id}/)
            const userData = await authService.getMe(); 
            setUser(userData); 
        } catch (error) {
            console.error("Session expirée ou invalide. Déconnexion.", error);
            logout(); // Nettoie le localStorage si le token est invalide
        }
    }
    setLoading(false); 
  }, [logout]);

  // Exécution de la vérification au montage
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);
  
  // --- FONCTIONS DU CONTEXTE ---

  const setUserRole = (role: string) => {
    // Fonction utilisée pour stocker une intention de rôle avant la connexion
    localStorage.setItem('user_role_temp', role); 
  };

  const login = async (credentials: any): Promise<User> => {
    setLoading(true);
    try {
        const response: AuthResponse = await authService.login(credentials); 
        const userData = response.user;
        
        setUser(userData); 
        localStorage.removeItem('user_role_temp'); 
        
        setLoading(false);
        return userData;

    } catch (error: any) {
        setLoading(false);
        // Gestion des erreurs d'API
        const apiError = error.response || {};
        const errorMessage = apiError.detail || Object.values(apiError).flat().join(' | ') || "Identifiants invalides.";
        throw new Error(errorMessage);
    }
  };


  // Affichage d'un spinner tant que la session n'est pas vérifiée
  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen text-lg text-green-700">
            <svg className="animate-spin h-5 w-5 mr-3 text-green-500" viewBox="0 0 24 24">
                {/* Icône de spinner SVG */}
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeDasharray="60" fill="none" className="opacity-25"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Vérification de la session en cours...</span>
        </div>
    );
  }

  return (
    <AuthContext.Provider 
        value={{ 
            userRole, 
            user, 
            isAuthenticated, 
            loading, 
            setUserRole, 
            login, 
            logout,
            refreshUser, 
        }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
}