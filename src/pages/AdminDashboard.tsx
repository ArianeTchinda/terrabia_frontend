// src/pages/AdminDashboard.tsx

import React from 'react';
import { FaUser, FaSeedling, FaTruck, FaTrash, FaChartLine } from 'react-icons/fa';

// Composant pour l'affichage d'un utilisateur [cite: 92-102]
const AdminUserCard: React.FC<{ name: string, location: string }> = ({ name, location }) => (
    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border-b border-gray-200 hover:bg-gray-100">
        <div>
            <p className="font-semibold text-gray-800 [cite: 92]">{name}</p>
            <p className="text-sm text-gray-500 [cite: 93]">{location}</p>
        </div>
        <button className="text-red-500 hover:text-red-700 text-sm font-semibold [cite: 94]">
            supprimer
        </button>
    </div>
);

const AdminDashboard: React.FC = () => {
  
  const mockAgriculteurs = [
    { name: 'EDIMA Christian [cite: 92]', location: 'Yaoundé simbock [cite: 93]' },
    { name: 'EDIMA Christian [cite: 95]', location: 'Yaoundé simbock [cite: 96]' },
  ];
  const mockLivreurs = [
    { name: 'EDIMA Christian [cite: 98]', location: 'Yaoundé simbock [cite: 98]' },
    { name: 'EDIMA Christian [cite: 100]', location: 'Yaoundé simbock [cite: 101]' },
  ];

  return (
    <div className="min-h-full max-w-4xl mx-auto p-6">
      
      {/* En-tête de la page 6 [cite: 88, 89] */}
      <div className="flex items-center mb-8">
        <img 
            src="https://via.placeholder.com/60?text=AD" 
            alt="Admin" 
            className="w-16 h-16 rounded-full object-cover mr-4 border-4 border-green-500"
        />
        <div>
            <h1 className="text-2xl font-bold text-green-900 [cite: 88]">Welcome</h1>
            <p className="text-xl text-gray-700 [cite: 89]">Administrateur</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Agriculteurs [cite: 90] */}
        <div className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-green-600">
            <h2 className="text-xl font-bold text-green-800 mb-4 flex items-center space-x-2 [cite: 90]">
                <FaSeedling /> <span>Agriculteurs</span>
            </h2>
            <div className="space-y-3">
                {mockAgriculteurs.map((user, index) => (
                    <AdminUserCard key={index} {...user} />
                ))}
            </div>
        </div>

        {/* Agence de livraison [cite: 91] */}
        <div className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-yellow-600">
            <h2 className="text-xl font-bold text-green-800 mb-4 flex items-center space-x-2 [cite: 91]">
                <FaTruck /> <span>Agence de livraison</span>
            </h2>
            <div className="space-y-3">
                {mockLivreurs.map((user, index) => (
                    <AdminUserCard key={index + 2} {...user} />
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;