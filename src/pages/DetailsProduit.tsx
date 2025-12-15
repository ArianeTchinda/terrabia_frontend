// src/pages/DetailsProduit.tsx 

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaArrowLeft, FaPlus, FaMinus, FaSpinner, FaCheckCircle } from 'react-icons/fa'; // Ajout de FaCheckCircle

import { productsService, Product } from '../services/api'; 

// 🚨 FONCTION UTILITAIRE POUR GÉRER LE PANIER LOCAL
const updateLocalCart = (productId: number, productDetails: Product, quantity: number) => {
    const cartString = localStorage.getItem('localCart');
    let cart = cartString ? JSON.parse(cartString) : [];

    // L'ID du produit est la clé unique
    const existingItemIndex = cart.findIndex((item: any) => item.productId === productId);

    if (existingItemIndex > -1) {
        // Si le produit existe, augmente la quantité
        cart[existingItemIndex].quantity += quantity;
    } else {
        // Sinon, ajoute le nouvel article
        cart.push({
            productId: productId,
            name: productDetails.name,
            price: productDetails.price,
            image: productDetails.image || '',
            quantity: quantity,
        });
    }

    localStorage.setItem('localCart', JSON.stringify(cart));
};


const DetailsProduit: React.FC = () => {
  const { id } = useParams<{ id: string }>(); 
  const navigate = useNavigate();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null); 

  // CHARGEMENT DES DONNÉES DU PRODUIT 
  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        
        const productId = parseInt(id);
        
        const data = await productsService.getProductDetails(productId);
        setProduct(data);
        
      } catch (err: any) {
        console.error("Erreur lors du chargement des détails du produit:", err);
        const message = err.response ? Object.values(err.response).flat().join(' | ') : "Produit introuvable ou erreur réseau.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  // LOGIQUE D'AJOUT AU PANIER (LOCAL)
  const handleAddToCart = () => {
    if (!product || quantity < 1) return;

    setAddingToCart(true); 
    setError(null);
    setSuccessMessage(null);

    try {
        updateLocalCart(product.id, product, quantity);
        // 🚨 AFFICHAGE DU MESSAGE DE SUCCÈS
        setSuccessMessage(`${quantity} ${product.name} a été ajouté au panier !`);
    } catch (e) {
        setError("Erreur lors de l'ajout au panier local.");
    } finally {
        // Simuler un léger délai pour que le message soit vu
        setTimeout(() => {
            setAddingToCart(false);
            // Optionnel: cacher le message de succès après 3 secondes
            // setSuccessMessage(null); 
        }, 500);
    }
  };


  if (loading) {
     return (
      <div className="min-h-full flex items-center justify-center p-10 text-green-600">
        <FaSpinner className="animate-spin mr-2" /> Chargement des détails...
      </div>
    );
  }

  if (error && !product) {
     return (
      <div className="min-h-full p-10 text-center">
        <h1 className="text-xl font-bold text-red-600 mb-4">Erreur de chargement</h1>
        <p className="text-gray-700">{error}</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-blue-500">Retour</button>
      </div>
    );
  }
  
  const simulatedRating = 4.5; 

  return (
    <div className="min-h-full bg-white rounded-xl shadow-lg -mt-4">
      
      <header className="flex items-center p-4">
        <FaArrowLeft className="text-2xl mr-4 text-gray-700 cursor-pointer" onClick={() => navigate(-1)} />
        <h1 className="text-xl font-bold text-green-900">Détails</h1>
      </header>
      
      {error && <p className="text-red-500 bg-red-100 p-3 rounded mb-4 mx-4">{error}</p>}
      
      {/* 🚨 AFFICHAGE DU MESSAGE DE SUCCÈS */}
      {successMessage && (
        <div className="flex items-center justify-center text-green-700 bg-green-100 p-3 rounded mb-4 mx-4 border-l-4 border-green-500">
            <FaCheckCircle className="mr-2" />
            <p className="font-medium text-sm">{successMessage}</p>
        </div>
      )}

      <div className="w-full h-60 overflow-hidden">
        <img 
          src={product!.image || `https://via.placeholder.com/600x400?text=${product!.name}`} 
          alt={product!.name} 
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-4">
            <h2 className="text-2xl font-bold text-green-900">{product!.name}</h2>
            <div className="flex items-center space-x-2 bg-green-600 text-white rounded-full p-1">
                <FaMinus 
                    onClick={() => setQuantity(q => Math.max(1, q - 1))} 
                    className="cursor-pointer" 
                    title="Diminuer la quantité"
                />
                <span className="text-sm font-semibold">{quantity}pcs</span>
                <FaPlus 
                    onClick={() => setQuantity(q => q + 1)} 
                    className="cursor-pointer" 
                    title="Augmenter la quantité"
                />
            </div>
        </div>
        
        <p className="text-xl font-extrabold text-green-600 mb-4">{product!.price}Fcfa</p>
        
        <div className="flex items-center space-x-2 mb-6">
            <img src="https://via.placeholder.com/40" alt="Vendeur" className="w-10 h-10 rounded-full object-cover" />
            <span className="font-semibold text-gray-700">Chenjo bober (ID Vendeur: {product!.farmer})</span>
            <div className="flex items-center text-yellow-500">
                <span>{simulatedRating}</span> <FaStar className="ml-1 text-sm" />
            </div>
        </div>

        <h3 className="text-xl font-bold text-green-900 mb-2">Description</h3>
        <p className="text-gray-700 leading-relaxed text-sm">
            {product!.description}
        </p>
      </div>
      
      {/* Bouton Ajouter au panier */}
      <div className="sticky bottom-0 p-4 bg-white border-t border-gray-100">
          <button 
            onClick={handleAddToCart}
            disabled={addingToCart}
            className="w-full py-4 bg-green-600 text-white font-bold text-xl rounded-lg shadow-lg hover:bg-green-700 transition duration-300 disabled:bg-gray-400 flex items-center justify-center space-x-2"
          >
            {addingToCart ? (
                <>
                    <FaSpinner className="animate-spin" /> <span>Ajout en cours...</span>
                </>
            ) : (
                <>
                    <FaPlus /> <span>Ajouter au panier</span>
                </>
            )}
          </button>
      </div>
    </div>
  );
};

export default DetailsProduit;