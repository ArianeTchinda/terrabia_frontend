// src/App.tsx
// Nécessite l'installation de 'react-router-dom' et 'react-icons'

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { AuthProvider } from './context/AuthContext';

// Importation de toutes les Pages (à créer)
import WelcomeOnboarding from './pages/WelcomeOnboarding';
import SelectionRole from './pages/SelectionRole';
import Connexion from './pages/Connexion';
import Profil from './pages/Profil'; 
import Inscription from './pages/Inscription';

// Vendeur (Agriculteur)
import MesProduits from './pages/MesProduits';
import AjouterProduit from './pages/AjouterProduit';

// Acheteur
import Accueil from './pages/Accueil';
import Panier from './pages/Panier';
import DetailsProduit from './pages/DetailsProduit';

// Livreur
import MesLivraisons from './pages/MesLivraisons';

// Commun & Admin
import MessagerieUnified from './pages/MessagerieAgriculteur';
import AdminDashboard from './pages/AdminDashboard';


const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Routes SANS Layout (Plein écran) */}
          <Route path="/" element={<WelcomeOnboarding />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/selection-role" element={<SelectionRole />} />

          {/* Routes AVEC Layout (Application Interne avec Sidebar) */}
          <Route path="/profil" element={<Layout><Profil /></Layout>} />
          <Route path="/messages" element={<Layout><MessagerieUnified /></Layout>} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/accueil" element={<Layout><Accueil /></Layout>} />
          <Route path="/panier" element={<Layout><Panier /></Layout>} />
          <Route path="/produit/:id" element={<Layout><DetailsProduit /></Layout>} />

          <Route path="/vendeur/produits" element={<Layout><MesProduits /></Layout>} />
          <Route path="/vendeur/ajouter-produit" element={<Layout><AjouterProduit /></Layout>} />

          <Route path="/livreur/livraisons" element={<Layout><MesLivraisons /></Layout>} />
          
          <Route path="/admin/dashboard" element={<Layout><AdminDashboard /></Layout>} />

          <Route path="*" element={<div className="p-10 text-center text-xl text-gray-700">404 - Page non trouvée</div>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;