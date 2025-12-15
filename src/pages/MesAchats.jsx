// src/pages/MesAchats.tsx
import React, { useState, useEffect } from 'react';
import { FaArrowLeft, FaSpinner } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { cartService } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface AchatData {
    id: number;
    product: number;
    product_name: string;
    quantity: number;
    total_price: number;
    date: string;
    paiement: number;
}

const MesAchats: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [achats, setAchats] = useState<AchatData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const formatPrice = (price: number) => price.toLocaleString('fr-FR') + ' Fcfa';
    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleString('fr-FR');

    useEffect(() => {
        const fetchAchats = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await cartService.getAchats();
                setAchats(data);
            } catch (err: any) {
                console.error(err);
                setError("Erreur lors du chargement de vos achats.");
            } finally {
                setLoading(false);
            }
        };

        fetchAchats();
    }, []);

    if (loading) {
        return <div className="text-center p-10 text-green-600">
            <FaSpinner className="animate-spin mr-2" /> Chargement de vos achats...
        </div>;
    }

    if (!loading && achats.length === 0) {
        return (
            <div className="p-6 text-center">
                <FaArrowLeft className="text-2xl mb-4 cursor-pointer" onClick={() => navigate(-1)} />
                <h1 className="text-xl font-bold text-green-900 mb-2">Mes Achats</h1>
                <p className="text-gray-600">Vous n'avez encore effectué aucun achat.</p>
            </div>
        );
    }

    return (
        <div className="p-4">
            <header className="flex items-center mb-6">
                <FaArrowLeft className="text-2xl mr-4 text-gray-700 cursor-pointer" onClick={() => navigate(-1)} />
                <h1 className="text-xl font-bold text-green-900">Mes Achats</h1>
            </header>

            <div className="space-y-4">
                {achats.map(achat => (
                    <div key={achat.id} className="bg-white p-4 rounded-xl shadow-md flex justify-between items-center">
                        <div>
                            <h3 className="font-semibold text-green-900">{achat.product_name}</h3>
                            <p className="text-gray-600 text-sm">
                                Quantité: {achat.quantity} | Total: {formatPrice(achat.total_price)}
                            </p>
                            <p className="text-gray-400 text-xs">Date: {formatDate(achat.date)}</p>
                        </div>
                        <span className="text-green-700 font-bold">{formatPrice(achat.total_price)}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MesAchats;
