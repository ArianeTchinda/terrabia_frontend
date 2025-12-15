// src/pages/Inscription.tsx (CORRIGÉ : Correspondance des champs du backend)

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserPlus, FaUser, FaEnvelope, FaPhone, FaLock, FaMapMarkerAlt } from 'react-icons/fa';
import { authService } from '../services/api'; 

const Inscription: React.FC = () => {
  const navigate = useNavigate();
  const [currentRole, setCurrentRole] = useState<string | null>(null); 
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
    
  // Vérification et initialisation pour éviter la boucle
  useEffect(() => {
    const role = localStorage.getItem('user_role_temp');
    if (!role) {
        // Redirection si le rôle n'a pas été sélectionné
        navigate('/selection-role', { replace: true });
    } else {
        setCurrentRole(role); 
    }
  }, [navigate]);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '', // Utilisé uniquement pour la validation frontend
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!currentRole) {
        setError("Erreur: Rôle non défini. Veuillez réessayer la sélection.");
        setLoading(false);
        return;
    }
    
    // Vérification de la correspondance des mots de passe (Frontend)
    if (formData.password !== formData.confirmPassword) {
        setError("Les mots de passe ne correspondent pas.");
        setLoading(false);
        return;
    }

    // 🚨 CORRECTION CLÉ : Construction de l'objet pour correspondre à l'API du backend
    const registrationData = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        password2: formData.confirmPassword, // Mappe 'confirmPassword' à 'password2'
        phone: formData.phone,
        address: formData.address,
        role: currentRole, // Utilise la valeur de l'état
    };

   try {
    console.log("Données d'inscription envoyées:", registrationData);
        await authService.register(registrationData); 
        
        localStorage.removeItem('user_role_temp'); 
        
        alert('Inscription réussie! Veuillez vous connecter.');
        navigate('/connexion', { replace: true }); 
        
    } catch (err: any) {
        const message = err.response && err.response.data
            ? Object.values(err.response.data).flat().join(' | ') 
            : "Erreur lors de l'inscription.";
        setError(message);
    } finally {
        setLoading(false);
    }
  };

  if (!currentRole) {
    return <div className="min-h-screen flex items-center justify-center text-green-700">Préparation du formulaire...</div>;
  }

  // --- RENDU DU FORMULAIRE ---
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white p-10 rounded-xl shadow-2xl max-w-md w-full border-t-8 border-green-600">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-green-900 mb-2">Créer un profil</h1>
          <p className="text-gray-500 mb-8">
            En tant que <strong className="text-yellow-600">{currentRole.toUpperCase()}</strong>
          </p> 
        </div>
        
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Nom d'utilisateur */}
          <div className="relative">
            <FaUser className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="text" name="username" placeholder="Nom d'utilisateur" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          {/* Email */}
          <div className="relative">
            <FaEnvelope className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="email" name="email" placeholder="Email" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          {/* Téléphone */}
          <div className="relative">
            <FaPhone className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="tel" name="phone" placeholder="Téléphone" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          {/* Localisation */}
          <div className="relative">
            <FaMapMarkerAlt className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="text" name="address" placeholder="Localisation" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>

          {/* Mot de passe (password) */}
          <div className="relative">
            <FaLock className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="password" name="password" placeholder="Mot de passe" onChange={handleChange} required disabled={loading}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          {/* Confirmation du Mot de passe (password2) */}
          <div className="relative">
            <FaLock className="absolute top-1/2 transform -translate-y-1/2 left-4 text-gray-400" />
            <input 
              type="password" name="confirmPassword" placeholder="Confirmer le mot de passe" onChange={handleChange} required disabled={loading}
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