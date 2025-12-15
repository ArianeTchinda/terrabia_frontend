// src/pages/MiseAJourProfil.tsx (AVEC LOGIQUE DE MISE À JOUR INTÉGRÉE)

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaSave, FaLock } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { authService, User } from '../services/api'; // 🚨 Importez User si ce n'est pas déjà fait

const Profil: React.FC = () => {
  const navigate = useNavigate();
  // 🚨 DÉSTRUCTURATION : Récupérez refreshUser (ou setUser si vous l'avez exposé)
  const { user, logout, refreshUser } = useAuth(); 
  
  const [formData, setFormData] = useState({
    name: user?.username || '', 
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.address || '',
    password: '', 
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  useEffect(() => {
    // Si user est disponible, initialiser ou réinitialiser le formulaire
    if (user) {
        setFormData({
            name: user.username,
            email: user.email,
            phone: user.phone,
            location: user.address,
            password: '', 
        });
        setMessage('');
    } else {
        setMessage("Chargement des données de profil...");
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    if (!user || !user.id) {
        setMessage('Erreur: ID utilisateur manquant.');
        setLoading(false);
        return;
    }
    
    // 1. Préparation des données à envoyer (PATCH)
    const dataToUpdate: Partial<User & { password?: string }> = {
        username: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.location,
    };
    
    // N'ajouter le mot de passe que s'il a été saisi
    if (formData.password) {
        dataToUpdate.password = formData.password;
    }
    
    try {
        // 2. Appel au service API pour la mise à jour
        const updatedUser = await authService.updateProfile(user.id, dataToUpdate);
        
        // 3. Mise à jour de l'état de l'utilisateur dans le AuthContext
        refreshUser(updatedUser); 
        
        // 4. Réinitialisation du champ mot de passe (sécurité)
        setFormData(prev => ({ ...prev, password: '' }));
        
        setMessage('✅ Votre profil a été mis à jour avec succès !');

    } catch (err: any) {
        console.error("Erreur de mise à jour du profil:", err);
        const apiError = err.response || {};
        const errorMessage = apiError.detail || Object.values(apiError).flat().join(' | ') || "Échec de la mise à jour.";
        setMessage(`❌ Erreur : ${errorMessage}`);
    } finally {
        setLoading(false);
    }
  };

  if (!user) {
      return (
        <div className="max-w-4xl mx-auto p-8 text-center mt-20">
            <p className="text-gray-500">{message}</p>
            <button onClick={logout} className="mt-4 text-red-500 hover:underline">Déconnexion</button>
        </div>
      );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-2xl mt-10">
      <h1 className="text-3xl font-bold text-green-900 mb-6 flex items-center space-x-3">
        <FaUser className="text-yellow-600" /> <span>Mon Profil ({user.role})</span>
      </h1>
      
      {message && (
          <p className={`text-center mb-4 p-2 rounded-lg border text-sm ${message.startsWith('✅') ? 'text-green-600 bg-green-50 border-green-200' : 'text-red-600 bg-red-50 border-red-200'}`}>
              {message}
          </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Nom */}
        <label className="block">
          <span className="text-gray-700 font-medium flex items-center"><FaUser className="mr-2 text-green-600"/> Nom complet</span>
          <input 
            type="text" 
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            disabled={loading}
            className="mt-1 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>

        {/* Email */}
        <label className="block">
          <span className="text-gray-700 font-medium flex items-center"><FaEnvelope className="mr-2 text-green-600"/> Email</span>
          <input 
            type="email" 
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            disabled={loading}
            className="mt-1 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>
        
        {/* Téléphone */}
        <label className="block">
          <span className="text-gray-700 font-medium flex items-center"><FaPhone className="mr-2 text-green-600"/> Téléphone</span>
          <input 
            type="tel" 
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            disabled={loading}
            className="mt-1 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>

        {/* Localisation */}
        <label className="block">
          <span className="text-gray-700 font-medium flex items-center"><FaMapMarkerAlt className="mr-2 text-green-600"/> Localisation</span>
          <input 
            type="text" 
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
            disabled={loading}
            className="mt-1 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>

        
        {/* Mot de passe (seulement si modification) */}
        <label className="block">
          <span className="text-gray-700 font-medium flex items-center"><FaLock className="mr-2 text-green-600"/> Nouveau Mot de passe (Laisser vide si pas de changement)</span>
          <input 
            type="password" 
            name="password"
            placeholder="********"
            value={formData.password} // 🚨 Important de binder la valeur si vous la réinitialisez
            onChange={handleChange}
            disabled={loading}
            className="mt-1 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>

        {/* Bouton de soumission */}
        <button 
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-300 flex items-center justify-center space-x-2 disabled:bg-gray-400"
        >
          <FaSave /> <span>{loading ? "Sauvegarde en cours..." : "Sauvegarder les modifications"}</span>
        </button>
      </form>
      
      <button 
        onClick={logout} 
        className="mt-6 w-full py-2 border border-red-500 text-red-500 font-semibold rounded-lg hover:bg-red-50 transition duration-300"
      >
        Déconnexion
      </button>
    </div>
  );
};

export default Profil;