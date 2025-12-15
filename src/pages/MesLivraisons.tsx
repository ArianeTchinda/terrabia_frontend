// src/pages/Inscription.tsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserPlus, FaUser, FaEnvelope, FaPhone, FaLock, FaMapMarkerAlt } from 'react-icons/fa';
import { authService } from '../services/api'; 

const Inscription: React.FC = () => {
  const navigate = useNavigate();
  const tempRole = localStorage.getItem('user_role_temp'); // Récupère le rôle temporaire
    
  // 🚨 CLÉ 2: Redirection si le rôle temporaire n'est pas défini (brise la boucle)
  useEffect(() => {
    if (!tempRole) {
        // Redirige l'utilisateur pour qu'il sélectionne un rôle d'abord
        navigate('/selection-role', { replace: true });
    }
  }, [tempRole, navigate]);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const registrationData = {
        ...formData,
        // Envoie le rôle temporaire avec les données d'inscription
        role: tempRole, 
    };

   try {
        await authService.register(registrationData); 
        
        // Supprime le rôle temporaire après une inscription réussie
        localStorage.removeItem('user_role_temp'); 
        
        alert('Inscription réussie! Veuillez vous connecter.');
        // Redirige vers la page de connexion, fin du flux
        navigate('/connexion', { replace: true }); 
        
    } catch (err: any) {
        const message = err.response 
            ? Object.values(err.response).flat().join(' | ') 
            : "Erreur lors de l'inscription.";
        setError(message);
    } finally {
        setLoading(false);
    }
  };

  if (!tempRole) {
    // Affiche un état de chargement/vide pendant la redirection
    return <div className="min-h-screen flex items-center justify-center">Redirection pour la sélection du rôle...</div>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white p-10 rounded-xl shadow-2xl max-w-md w-full border-t-8 border-green-600">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-green-900 mb-2">Créer un profil</h1>
          <p className="text-gray-500 mb-8">
            En tant que <strong className="text-yellow-600">{tempRole?.toUpperCase()}</strong>
          </p> 
        </div>
        
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* ... (Form fields: Name, Email, Phone, Location, Password) ... */}

          <div className="relative">
            <FaUser className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="text" name="username" placeholder="Nom d'utilisateur" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          <div className="relative">
            <FaEnvelope className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="email" name="email" placeholder="Email" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          <div className="relative">
            <FaPhone className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="tel" name="phone" placeholder="Téléphone" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          <div className="relative">
            <FaMapMarkerAlt className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="text" name="address" placeholder="Localisation" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>

          <div className="relative">
            <FaLock className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="password" name="password" placeholder="Mot de passe" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-300 flex items-center justify-center space-x-2 disabled:bg-gray-400"
          >
            <FaUserPlus /> <span>{loading ? "CRÉATION EN COURS..." : "CRÉER UN COMPTE"}</span>
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
                Vous avez changé d'avis? <button onClick={() => navigate('/selection-role')} className="text-yellow-600 hover:text-yellow-700 font-medium">Changer de rôle</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Inscription;