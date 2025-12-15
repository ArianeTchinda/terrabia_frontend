import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const messages = [
  "Vous êtes un agriculteur? Trouvez des acheteurs pour écouler vos produits.",
  "Rejoignez notre plateforme pour maximiser vos ventes.",
  "Profitez de notre soutien pour vos besoins agricoles."
];

const WelcomeOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex(prevIndex => (prevIndex + 1) % messages.length);
    }, 3000); // Change the text every 3 seconds

    return () => clearInterval(interval); 
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-green-700 p-6">
      <div className="bg-white p-10 rounded-xl shadow-2xl max-w-md w-full text-center">
        <div className="text-4xl font-extrabold text-green-800 mb-5">Terrabia Connect</div>
        <h1 className="text-3xl font-semibold text-green-700 mb-4">Bienvenue !</h1>
        <p className="text-gray-600 mb-8">
          {messages[currentMessageIndex]} {/* Display changing message */}
        </p>
        <button 
          onClick={() => navigate('/selection-role')} 
          className="w-full py-3 bg-yellow-500 text-green-900 font-bold rounded-lg shadow-lg hover:bg-yellow-600 transition duration-300"
        >
          COMMENCER
        </button>
        <button 
          onClick={() => navigate('/connexion')} 
          className="mt-4 text-green-600 hover:text-green-800 text-sm"
        >
          SKIP (Passer à la Connexion)
        </button>
      </div>
    </div>
  );
};

export default WelcomeOnboarding;