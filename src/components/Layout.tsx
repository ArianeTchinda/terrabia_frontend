// src/components/Layout.tsx (Pour confirmation de l'utilisation)

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
   
    const { isAuthenticated, loading } = useAuth();
    
    // Attendre la fin du checkAuth
    if (loading) {
        return <div className="flex items-center justify-center min-h-screen">Chargement...</div>;
    }

    // Si non connecté, rediriger vers la page de connexion
    if (!isAuthenticated) {
        return <Navigate to="/connexion" replace />;
    }

    // Si connecté, afficher le Layout avec le Sidebar
    return (
        <div className="flex min-h-screen">
            <Sidebar /> 
            
            <main className="flex-1 ml-64 p-6 overflow-y-auto bg-gray-50">
                {children} 
            </main>
        </div>
    );
};

export default Layout;