// src/pages/SelectionRole.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, ROLES } from '../context/AuthContext';
import { FaUserPlus, FaSeedling, FaShoppingCart, FaTruck } from 'react-icons/fa';

interface RoleCardProps {
    role: string;
    title: string;
    description: string;
    icon: React.ReactNode;
}

const RoleCard: React.FC<RoleCardProps> = ({ role, title, description, icon }) => {
    const navigate = useNavigate();
    const { setUserRole } = useAuth();

    const handleSelect = () => {
        // 🚨 CLÉ 1: Stocke le rôle temporaire dans le Local Storage via le contexte
        setUserRole(role); 
        // Redirige vers la page d'inscription pour créer le compte
        navigate('/inscription'); 
    };

    return (
        <div 
            onClick={handleSelect}
            className="flex items-start p-6 bg-white rounded-xl shadow-lg border-l-8 border-green-500 hover:shadow-xl transition duration-300 cursor-pointer"
        >
            <div className="text-4xl text-green-600 mr-4 mt-1">
                {icon}
            </div>
            <div>
                <h2 className="text-xl font-bold text-green-900 mb-1">{title}</h2>
                <p className="text-sm text-gray-600">{description}</p>
                <button className="mt-3 text-sm font-semibold text-yellow-600 hover:underline">
                    Choisir et M'inscrire
                </button>
            </div>
        </div>
    );
};

const SelectionRole: React.FC = () => {
    const navigate = useNavigate();
    
    // Si l'utilisateur est déjà connecté, on le redirige vers son tableau de bord
    // const { isAuthenticated, user } = useAuth();
    // if (isAuthenticated) navigate('/profil', { replace: true }); 
    
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-extrabold text-green-900 mb-2">
                    <FaUserPlus className="inline-block mr-2 text-yellow-500" /> SELECTIONNEZ VOTRE RÔLE
                </h1>
                <p className="text-gray-500">Choisissez le type de compte que vous souhaitez créer.</p>
            </div>

            <div className="space-y-6 max-w-lg w-full">
                <RoleCard 
                    role={ROLES.AGRICULTEUR}
                    title="Je suis un agriculteur"
                    description="Trouvez des acheteurs pour écouler vos produits et gérez vos stocks."
                    icon={<FaSeedling />}
                />
                <RoleCard 
                    role={ROLES.ACHETEUR}
                    title="Je suis un acheteur"
                    description="Accédez aux produits frais de la ferme près de chez vous en un clic."
                    icon={<FaShoppingCart />}
                />
                 <RoleCard 
                    role={ROLES.LIVREUR}
                    title="Je suis un livreur"
                    description="Gagnez de l'argent en livrant les produits aux acheteurs de la zone."
                    icon={<FaTruck />}
                />
            </div>
            
            <div className="mt-8 text-center">
                <p className="text-sm text-gray-600">
                    Déjà un compte ? <button onClick={() => navigate('/connexion')} className="text-green-600 hover:text-green-700 font-medium">Connectez-vous ici</button>
                </p>
            </div>
        </div>
    );
};

export default SelectionRole;