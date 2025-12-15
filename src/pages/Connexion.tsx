// src/pages/Connexion.tsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, ROLES } from '../context/AuthContext'; 
import { FaLock,  FaUser, FaSignInAlt } from 'react-icons/fa';

const Connexion: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth(); 

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const credentials = { username: username, password: password };

   try {
        
        const userData = await login(credentials); 
        localStorage.removeItem('localCart'); 
            
        // REDIRECTION BASÉE SUR LE RÔLE RÉEL DU SERVEUR
        const actualRole = userData.role; 

        let homePath = '/profil'; 
        switch(actualRole.toLowerCase()) {
            case ROLES.ACHETEUR.toLowerCase(): homePath = '/accueil'; break;
            case ROLES.AGRICULTEUR.toLowerCase(): homePath = '/vendeur/produits'; break;
            case ROLES.LIVREUR.toLowerCase(): homePath = '/livreur/livraisons'; break;
            case ROLES.ADMIN.toLowerCase(): homePath = '/admin/dashboard'; break;
            default: homePath = '/selection-role';
        }
         navigate(homePath, { replace: true });
    } catch (err: any) {
        // FIX: Utilise le message d'erreur précis fourni par le contexte
        setError(err.message || "Échec de la connexion. Vérifiez vos identifiants.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white p-10 rounded-xl shadow-2xl max-w-md w-full border-t-8 border-green-600">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-green-900 mb-2">Connexion</h1>

          <p className="text-gray-500 mb-8">Accédez à votre espace</p> 
        </div>
        
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form onSubmit={handleLogin} className="space-y-6">

          <div className="relative">
            <FaUser className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Nom d'utilisateur"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          {/* Mot de passe */}
          <div className="relative">
            <FaLock className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="password" 
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          {/* Bouton Connexion */}
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-300 flex items-center justify-center space-x-2 disabled:bg-gray-400"
          >
            <FaSignInAlt /> <span>{loading ? "CONNEXION EN COURS..." : "SE CONNECTER"}</span>
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
                Pas encore de compte? <button onClick={() => navigate('/inscription')} className="text-yellow-600 hover:text-yellow-700 font-medium">Créer un profil</button>
          </p>
          <button className="mt-2 text-sm text-gray-500 hover:text-gray-700">
            Mot de passe oublié?
          </button>
        </div>
      </div>
    </div>
  );
};

export default Connexion;