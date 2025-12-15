// src/pages/Solde.tsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaWallet, FaPlusCircle, FaSpinner } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { cartService, AcheteurProfile } from '../services/api';

const Solde: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [profile, setProfile] = useState<AcheteurProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [rechargeAmount, setRechargeAmount] = useState<number>(1000); // Montant par défaut
    const [isProcessing, setIsProcessing] = useState(false);

    const formatPrice = (price: number | string) => {
        const numPrice = typeof price === 'string' ? parseFloat(price) : price;
        return numPrice.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + 'Fcfa';
    }

    // Fonction pour charger le profil (et donc le solde)
    const fetchProfile = async () => {
        setLoading(true);
        setError(null);
        try {
            const fetchedProfile = await cartService.getAcheteurProfile();
            setProfile(fetchedProfile);
        } catch (err: any) {
             setError("Impossible de charger le profil acheteur.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchProfile();
        } else {
            navigate('/login');
        }
    }, [user, navigate]);


    // Logique de rechargement
    const handleRecharge = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isProcessing || rechargeAmount <= 0 || !profile) return;

        setIsProcessing(true);
        setError(null);

        // Calculer le nouveau solde total (l'API PATCH s'attend au solde final)
        const newTotalSold = profile.sold + rechargeAmount;

        try {
            // L'API sera appelée pour mettre à jour le solde total
            await cartService.updateAcheteurSold(newTotalSold);

            alert(`Rechargement de ${formatPrice(rechargeAmount)} réussi. Nouveau solde : ${formatPrice(newTotalSold)}.`);
            
            // Recharger les données pour mettre à jour l'affichage
            await fetchProfile(); 
            setRechargeAmount(1000); // Réinitialiser le montant de rechargement
            
        } catch (err: any) {
            console.error("Erreur de rechargement:", err);
            let detailError = "Échec du rechargement. Veuillez réessayer.";
            if (err.response) {
                detailError = Object.values(err.response).flat().join(' | ');
            }
            setError("Erreur : " + detailError);
        } finally {
            setIsProcessing(false);
        }
    };


    if (loading) {
        return <div className="text-center p-10 text-green-600"><FaSpinner className="animate-spin mr-2" /> Chargement du profil...</div>;
    }

    return (
        <div className="p-4">
            <header className="flex items-center mb-8">
                <FaArrowLeft className="text-2xl mr-4 text-gray-700 cursor-pointer" onClick={() => navigate(-1)} />
                <h1 className="text-xl font-bold text-green-900">Recharger mon Solde</h1>
            </header>

            {error && <p className="text-red-500 bg-red-100 p-3 rounded mb-4">{error}</p>}

            {/* Affichage Solde Actuel */}
            <div className="bg-green-600 p-6 rounded-xl shadow-lg flex justify-between items-center mb-8">
                <div className="flex items-center text-white">
                    <FaWallet className="mr-3" size={24} />
                    <div>
                        <p className="text-sm opacity-90">Solde Actuel</p>
                        <strong className="text-2xl font-extrabold">{formatPrice(profile?.sold || 0)}</strong>
                    </div>
                </div>
            </div>

            {/* Formulaire de Rechargement */}
            <form onSubmit={handleRecharge} className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-lg font-bold text-green-800 mb-4">Montant à Recharger</h2>
                
                <div className="mb-4">
                    <label htmlFor="rechargeAmount" className="block text-gray-700 text-sm font-medium mb-2">
                        Montant (Fcfa)
                    </label>
                    <input
                        id="rechargeAmount"
                        type="number"
                        min="100"
                        step="100"
                        value={rechargeAmount}
                        onChange={(e) => setRechargeAmount(parseFloat(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
                        required
                        disabled={isProcessing}
                    />
                </div>

                <div className="mb-6">
                    <p className="text-sm text-gray-600">Le nouveau solde après rechargement sera : <strong className="text-green-800">{formatPrice((profile?.sold || 0) + rechargeAmount)}</strong></p>
                </div>
                
                <button
                    type="submit"
                    className="w-full py-3 bg-yellow-500 text-green-900 font-bold text-lg rounded-full shadow-md hover:bg-yellow-600 transition duration-300 flex items-center justify-center space-x-2 disabled:bg-gray-400"
                    disabled={isProcessing || rechargeAmount <= 0}
                >
                    {isProcessing ? (
                        <>
                            <FaSpinner className="animate-spin" /> <span>Traitement...</span>
                        </>
                    ) : (
                        <>
                            <FaPlusCircle /> <span>Recharger maintenant</span>
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default Solde;