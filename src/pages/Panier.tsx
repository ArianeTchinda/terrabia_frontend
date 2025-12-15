// src/pages/Panier.tsx (Version Complète)

import React, { useState, useEffect, useCallback } from 'react';
import { FaTrash, FaPlus, FaMinus, FaArrowLeft, FaCreditCard, FaShoppingCart, FaSpinner } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import { cartService } from '../services/api'; 
import { useAuth } from '../context/AuthContext'; 

// INTERFACE DU PANIER LOCAL
interface CartItemData {
    productId: number; 
    name: string;
    price: string; 
    image?: string; 
    quantity: number;
}
interface CartItemProps {
    item: CartItemData;
    onUpdateQuantity: (productId: number, newQuantity: number) => void;
    onRemove: (productId: number) => void;
    isUpdating: boolean;
}

// Composant CartItem
const CartItem: React.FC<CartItemProps> = ({ item, onUpdateQuantity, onRemove, isUpdating }) => {
    
    const unitPrice = parseFloat(item.price); 
    const totalItem = unitPrice * item.quantity;

    const handleIncrease = () => onUpdateQuantity(item.productId, item.quantity + 1);
    const handleDecrease = () => {
        if (item.quantity > 1) {
            onUpdateQuantity(item.productId, item.quantity - 1);
        } else {
            onRemove(item.productId); 
        }
    };
    
    const formatPrice = (price: number) => price.toLocaleString('fr-FR') + 'Fcfa';

    return (
        <div className="flex items-center bg-white p-3 rounded-lg shadow-md mb-4 border border-gray-200">
            
            <FaTrash 
                className="text-red-500 cursor-pointer text-sm mr-3 flex-shrink-0" 
                onClick={() => onRemove(item.productId)} 
                title="Supprimer l'article"
            />
            
            <img 
                src={item.image || `https://via.placeholder.com/50x50?text=${item.name.charAt(0)}`}
                alt={item.name}
                className="w-12 h-12 object-cover rounded mr-3 flex-shrink-0"
            />

            <div className="flex-grow min-w-0 mr-4">
                <h3 className="text-md font-semibold text-green-900 truncate">{item.name}</h3>
                <p className="text-xs text-gray-500">{formatPrice(unitPrice)}</p>
            </div>

            <div className="flex items-center space-x-4 flex-shrink-0">
                <span className="text-lg font-bold text-green-700 min-w-[70px] text-right">{formatPrice(totalItem)}</span>
                
                <div className="flex items-center space-x-1 bg-green-600 text-white rounded-full p-1 opacity-100" style={{ opacity: isUpdating ? 0.6 : 1 }}>
                    <FaMinus 
                        className="text-xs cursor-pointer" 
                        onClick={handleDecrease}
                        style={{ pointerEvents: isUpdating ? 'none' : 'auto' }}
                    />
                    <span className="text-xs font-semibold">{item.quantity}</span>
                    <FaPlus 
                        className="text-xs cursor-pointer" 
                        onClick={handleIncrease}
                        style={{ pointerEvents: isUpdating ? 'none' : 'auto' }}
                    />
                </div>
            </div>
        </div>
    );
};

const Panier: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth(); 

    const [cartItems, setCartItems] = useState<CartItemData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isUpdating, setIsUpdating] = useState(false); 
    const [isCheckingOut, setIsCheckingOut] = useState(false);

    // Fonction utilitaire pour mettre à jour le localStorage et le state
    const updateLocalCartStorage = (newCart: CartItemData[]) => {
        localStorage.setItem('localCart', JSON.stringify(newCart));
        setCartItems(newCart);
    };

    // CHARGEMENT DU PANIER DEPUIS LE LOCALSTORAGE
    const fetchCart = useCallback(() => {
        setLoading(true);
        setError(null);
        try {
            const cartString = localStorage.getItem('localCart');
            const localCart = cartString ? JSON.parse(cartString) : [];
            setCartItems(localCart);
        } catch (err: any) {
            setError("Erreur lors du chargement du panier local.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    // MISE À JOUR DE LA QUANTITÉ LOCALE
    const handleUpdateQuantity = (productId: number, newQuantity: number) => {
        if (newQuantity < 1) return;
        
        const newCart = cartItems.map(item => 
            item.productId === productId ? { ...item, quantity: newQuantity } : item
        );
        updateLocalCartStorage(newCart);
    };
    
    // SUPPRESSION D'ARTICLE LOCALE
    const handleRemoveItem = (productId: number) => {
        const newCart = cartItems.filter(item => item.productId !== productId);
        updateLocalCartStorage(newCart);
    };
    
    // CALCUL DU TOTAL
    const subtotal = cartItems.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0); 
    const reduction = 0; 
    const shippingFee = 1000; 
    const netToPay = subtotal - reduction + shippingFee; 
    
    const formatPrice = (price: number) => price.toLocaleString('fr-FR') + 'Fcfa';
    
    
    if (loading) {
        return <div className="text-center p-10 text-green-600"><FaSpinner className="animate-spin mr-2" /> Chargement de votre panier...</div>;
    }
    
    if (!loading && cartItems.length === 0) {
        return (
            <div className="p-6 text-center"> 
                <header className="flex items-center mb-6">
                    <FaArrowLeft className="text-2xl mr-4 text-gray-700 cursor-pointer" onClick={() => navigate(-1)} />
                    <h1 className="text-xl font-bold text-green-900">Panier</h1>
                </header>
                <FaShoppingCart className="text-6xl text-gray-400 mx-auto mb-4" />
                <p className="text-lg text-gray-600">Votre panier est vide.</p>
                <button 
                    onClick={() => navigate('/accueil')} 
                    className="mt-4 text-white bg-green-600 py-2 px-4 rounded-full"
                >
                    Commencer vos achats
                </button>
            </div>
        );
    }
    
    // 🚨 FONCTION DE PAIEMENT 
    const handleCheckout = async () => {
        if (isCheckingOut || cartItems.length === 0) return;
        
        // La vérification reste pour s'assurer que l'utilisateur est bien connecté.
        if (!user || !user.id) {
            setError("Veuillez vous connecter pour procéder au paiement. Votre ID utilisateur est requis par le serveur.");
            return;
        }

        setIsCheckingOut(true);
        setError(null);
        
        try {
            // 1. CRÉER L'OBJET PAIEMENT (POST /api/orders/checkout/)
            // L'ID acheteur n'est plus envoyé (laissez le backend l'inférer du token)
            const paymentResult = await cartService.createPayment(netToPay, 'SUCCES'); 
             // 3. SUCCÈS : Vider le panier local
            localStorage.removeItem('localCart'); 
            setCartItems([]);
            
            const paiementStatus = paymentResult.status; 

            if (!paiementStatus || paiementStatus.toLowerCase() !== 'succes') {
                 throw new Error("Erreur lors du paiement. Statut inattendu reçu du serveur.");
            }

            // 2. CRÉER LES LIGNES D'ACHAT (ACHATS) POUR CHAQUE ARTICLE DU PANIER
            const achatPromises = cartItems.map(item => {
                const unitPrice = parseFloat(item.price);
                const totalItemPrice = unitPrice * item.quantity;
                
                // POST /api/orders/achats/
                return cartService.getAchats();
            });

            // Exécuter toutes les créations d'achat en parallèle
            await Promise.all(achatPromises);
            
            // 3. SUCCÈS : Vider le panier local
            localStorage.removeItem('localCart'); 
            setCartItems([]);
            
            alert("Paiement réussi ! Votre commande est en cours de traitement.");

        } catch (err: any) {
            console.error("Erreur lors du paiement:", err);
            // Amélioration de la gestion d'erreur (affiche les erreurs détaillées du backend)
            let detailError = "Erreur réseau ou paiement refusé. Veuillez vérifier votre connexion et votre statut d'utilisateur.";
            if (err.response) {
                // Affiche les messages d'erreur du backend (ex: {"acheteur": ["Ce champ est obligatoire"]})
                detailError = Object.values(err.response).flat().join(' | ');
            }
            
            setError("Échec du paiement : " + detailError);
        } finally {
            setIsCheckingOut(false);
        }
    };

    return (
        <div className="-mt-4 p-4"> 
            
            <header className="flex items-center mb-6">
                <FaArrowLeft className="text-2xl mr-4 text-gray-700 cursor-pointer" onClick={() => navigate(-1)} />
                <h1 className="text-xl font-bold text-green-900">Panier</h1>
                {isUpdating && <span className="ml-4 text-sm text-yellow-600">Mise à jour...</span>}
            </header>

            {error && <p className="text-red-500 bg-red-100 p-3 rounded mb-4">{error}</p>}

            <div className="mb-6 p-4 bg-gray-100 rounded-lg">
                <h2 className="text-lg font-bold text-green-800 mb-4">Récapitulatif des commandes</h2>
                <div className="space-y-3">
                    {cartItems.map(item => (
                        <CartItem 
                            key={item.productId} 
                            item={item} 
                            onUpdateQuantity={handleUpdateQuantity}
                            onRemove={handleRemoveItem}
                            isUpdating={isUpdating}
                        />
                    ))}
                </div>
            </div>
            
            <button 
                onClick={() => navigate('/')} 
                className="text-green-600 font-medium text-sm mb-6 hover:text-green-700 transition duration-150"
            >
                Ajouter des produits
            </button>

            <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
                <h2 className="text-xl font-bold text-green-800 mb-4">Facture</h2>
                
                <div className="space-y-3 mb-6 text-md">
                    <div className="flex justify-between text-gray-700">
                        <span >Total:</span>
                        <span className="font-medium">{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                        <span >Réduction:</span>
                        <span className="font-medium">{formatPrice(reduction)}</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                        <span >Frais de livraison:</span>
                        <span className="font-medium">{formatPrice(shippingFee)}</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-gray-200 text-xl font-bold text-green-900">
                        <span >Net À Payer:</span>
                        <span >{formatPrice(netToPay)}</span>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
                <h2 className="text-xl font-bold text-green-800 mb-4">Détails de la livraison</h2>
                <div className="space-y-2 text-gray-700 text-sm">
                    <p className="font-semibold">{user?.username || 'Eric Noubousse (Par défaut)'}</p>
                    <p >Jeudi 08H00 (Date/Heure par défaut)</p>
                    <p >{user?.address || 'Adresse non renseignée'} <button className="ml-2 text-blue-500 text-xs">Modifier</button></p>
                    <p >{user?.phone || 'Téléphone non renseigné'}</p>
                </div>
            </div>
            
            <button 
                onClick={handleCheckout}
                className="w-full py-4 bg-green-600 text-white font-bold text-xl rounded-full shadow-lg hover:bg-green-700 transition duration-300 flex items-center justify-center space-x-2 mb-4 disabled:bg-gray-400"
                disabled={isCheckingOut || cartItems.length === 0}
            >
                {isCheckingOut ? (
                    <>
                        <FaSpinner className="animate-spin" /> <span>Paiement en cours...</span>
                    </>
                ) : (
                    <>
                        <FaCreditCard /> <span>Effectuer le paiement</span>
                    </>
                )}
            </button>
        </div>
    );
};

export default Panier;