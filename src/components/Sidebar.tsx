// src/components/Sidebar.tsx

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getNavigationLinks, ROLES } from '../constants';
import { useAuth } from '@/context/AuthContext';
import { FaSignOutAlt } from 'react-icons/fa';

const Sidebar: React.FC = () => {
  const { userRole, setUserRole } = useAuth();
  const location = useLocation();
  
  if (userRole === ROLES.UNLOGGED) return null; 

  const links = getNavigationLinks(userRole);
  
  const handleLogout = () => {
    setUserRole(ROLES.UNLOGGED); 
    // Redirection à la déconnexion
    window.location.href = '/selection-role'; 
  }

  // Couleurs Terrabia : 
  // bg-green-900 (Vert foncé) | text-yellow-500 (Or d'accent) | bg-green-600 (Vert primaire)

  return (
    <nav className="fixed top-0 left-0 w-64 h-screen bg-green-900 text-white p-6 shadow-2xl flex flex-col z-50">
      <div className="text-2xl font-bold mb-8 text-yellow-500 text-center">
        Terrabia Connect
      </div>
      
      <div className="bg-green-700 text-sm font-semibold py-1 px-3 rounded-md mb-6 text-center">
        Rôle: {userRole.toUpperCase()}
      </div>
      
      <ul className="flex flex-col space-y-2 flex-grow">
        {links.map((link) => {
          const isActive = location.pathname.startsWith(link.path);
          return (
            <li key={link.path}>
              <Link 
                to={link.path} 
                className={`flex items-center p-3 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'bg-yellow-500 text-green-900 font-semibold shadow-md' 
                    : 'text-gray-200 hover:bg-green-700 hover:text-white'
                }`}
              >
                <span className="mr-3 text-lg">{link.icon}</span> 
                {link.name}
              </Link>
            </li>
          );
        })}
      </ul>
      
      <button 
        onClick={handleLogout} 
        className="mt-auto flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2 rounded-lg transition-colors duration-200 shadow-lg"
      >
        <FaSignOutAlt className="mr-2" /> Déconnexion
      </button>
    </nav>
  );
};

export default Sidebar;