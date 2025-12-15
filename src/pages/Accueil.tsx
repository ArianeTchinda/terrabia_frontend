// src/pages/Accueil.tsx (Complet et Corrigé)

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaStar, FaPlus, FaSpinner, FaShoppingBasket, FaUtensils, FaCommentDots } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext'; 
import { productsService, Product, Category , cartService, chatService} from '../services/api'; 

// --- Product Card Component (CORRIGÉ) ---
interface ProductCardProps {
    id: number;
    name: string;
    price: string; 
    rating: number; 
    image?: string; 
    farmerId: number; 
}
const AcheteurProductCard: React.FC<ProductCardProps> = ({ id, name, price, rating, image, farmerId }) => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const formattedPrice = price.includes('Fcfa') ? price : `${Number(price).toLocaleString('fr-FR')} Fcfa`;

    const handleNavigateToDetails = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigate(`/produit/${id}`);
    };

    const handleAddToCartBackend = async (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!user) {
            alert("Veuillez vous connecter pour ajouter des articles au panier.");
            navigate('/login');
            return;
        }

        try {
            await cartService.addItemToCart(id, 1);

            let localCart = JSON.parse(localStorage.getItem("localCart") || "[]");

            const existing = localCart.find((item: any) => item.productId === id);

            if (existing) {
                existing.quantity += 1;
            } else {
                localCart.push({
                    productId: id,
                    name,
                    price,
                    image,
                    quantity: 1
                });
            }

            localStorage.setItem("localCart", JSON.stringify(localCart));
            alert("Produit ajouté au panier !");

        } catch (error) {
            console.error("Erreur d’ajout au panier:", error);
            alert("Échec de l'ajout au panier. Consultez la console pour plus de détails.");
        }
    };
    
    // 🚨 NOUVELLE FONCTION: Gérer le début de la discussion
    const handleStartChat = async (e: React.MouseEvent) => {
        e.stopPropagation();
        
        if (!user || user.role !== 'Acheteur') {
            alert("Seuls les acheteurs connectés peuvent initier une conversation.");
            navigate('/login');
            return;
        }

        if (user.id === farmerId) {
            alert("Vous ne pouvez pas discuter avec vous-même.");
            return;
        }

        try {
        
            const newConversation = await chatService.createConversation(user.id, farmerId);
            
            // Rediriger vers la page de messagerie unifiée, en sélectionnant la nouvelle/existante conversation
            navigate(`/messages?convId=${newConversation.id}`);

        } catch (error: any) {
            console.error("Erreur lors de la création/ouverture de la conversation:", error);
            const errorMessage = error.response ? Object.values(error.response).flat().join(' | ') : "Erreur inconnue.";
            alert(`Impossible de démarrer la discussion : ${errorMessage}`);
        }
    };


    return (
        <div
            className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 flex flex-col cursor-pointer"
            onClick={() => navigate(`/produit/${id}`)}
        >
            <div className="relative">
                <img
                    src={image || `https://via.placeholder.com/300x200?text=${name}`}
                    alt={name}
                    className="w-full h-40 object-cover"
                />
                <div className="absolute top-2 right-2 flex items-center bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-sm font-semibold">
                    {rating} <FaStar className="ml-1 text-yellow-500 text-xs" />
                </div>
            </div>

            <div className="p-3 flex flex-col flex-grow">
                <h3 className="text-lg font-bold text-green-900 mb-2 line-clamp-2">{name}</h3>
                <div className="flex justify-between items-center mt-auto pt-2">

                    <span className="text-xl font-extrabold text-green-600">
                        {formattedPrice}
                    </span>

                    <div className="flex space-x-2">
                         
                        <button
                            onClick={handleStartChat}
                            className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition duration-200 shadow-md active:scale-95"
                            title="Discuter avec l'agriculteur"
                        >
                            <FaCommentDots />
                        </button>
                        
                        <button
                            onClick={handleAddToCartBackend}
                            className="p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition duration-200 shadow-md active:scale-95"
                            title="Ajouter au panier"
                        >
                            <FaPlus />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- Category Card Component (INCHANGÉ) ---
interface CategoryCardProps {
    categoryName: string;
    onSelect: () => void;
    isActive: boolean;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ categoryName, onSelect, isActive }) => {
    
    const baseClasses = "flex items-center px-6 py-3 rounded-full transition duration-200 flex-shrink-0 cursor-pointer text-center whitespace-nowrap min-w-fit h-[50px]";
    const activeClasses = "bg-green-700 text-white font-bold shadow-md";
    const inactiveClasses = "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-green-100 font-medium";

    return (
        <div 
            className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
            onClick={onSelect}
        >
            {categoryName}
        </div>
    );
};


// --- Accueil Component ---

const Accueil: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
        navigate('/login'); 
    }
  }, [isAuthenticated, authLoading, navigate]);


  const fetchProducts = useCallback(async () => {
        if (!isAuthenticated) return; 

        try {
            setError(null);
            setLoading(true);
            
            let fetchedProducts: Product[] = [];

            if (selectedCategoryId !== null) {
                const categoryData = await productsService.getProductsByCategory(selectedCategoryId);
                const categoryProducts = categoryData.products || [];
                
                if (searchTerm) {
                    fetchedProducts = categoryProducts.filter(p => 
                        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        p.description.toLowerCase().includes(searchTerm.toLowerCase())
                    );
                } else {
                    fetchedProducts = categoryProducts;
                }
                
            } else {
                const response = await productsService.getPublicProducts(
                    100, 
                    0, 
                    searchTerm
                );
                fetchedProducts = response.results;
            }
            
            const productsWithRating = fetchedProducts.map(p => ({
                ...p,
                rating: 4.5, 
                image: p.image || '', 
            }));
            
            setProducts(productsWithRating);
            
        } catch (err: any) {
            console.error("Erreur lors du chargement des produits:", err);
            const errorMessage = err.response 
                ? Object.values(err.response).flat().join(' | ') 
                : "Impossible de charger les produits.";
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
  }, [searchTerm, selectedCategoryId, isAuthenticated]); 


  const fetchCategories = async () => {
    if (!isAuthenticated) return;

    try {
        const response = await productsService.getCategories();
        setCategories(response.results.filter(c => c.active)); 
    } catch (err) {
        console.error("Erreur lors du chargement des catégories", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
        fetchCategories();
    }
  }, [isAuthenticated]);
  
  useEffect(() => {
    if (isAuthenticated) {
        const timeoutId = setTimeout(() => {
          fetchProducts();
        }, 300); 
        
        return () => clearTimeout(timeoutId);
    }

  }, [fetchProducts, isAuthenticated]); 
  
  const handleCategorySelect = (id: number | null) => {
      setSelectedCategoryId(id);
  };
  
  if (authLoading || !isAuthenticated) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <FaSpinner className="animate-spin h-8 w-8 text-green-600" />
            <span className="ml-3 text-lg text-gray-700">Vérification de la session...</span>
        </div>
    );
  }

  return (
    <div className="min-h-full -mt-4">
      
      <header className="mb-4">
        
        <h1 className="text-xl font-bold text-green-900">
          Bonjour {user?.username || 'Utilisateur'} 👋
        </h1> 
        <p className="text-gray-600 text-sm">De nouveaux produits à vendre ?</p>
      </header>
      
      {/* Barre de Recherche */}
      <div className="flex items-center bg-white p-3 rounded-lg shadow-md mb-6 border border-gray-200">
        <FaSearch className="text-gray-400 mr-3" />
        <input 
          type="text" 
          placeholder="Rechercher un produit (Nom, Description...)" 
          className="w-full text-gray-700 focus:outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="text-gray-500 ml-2">
                &times;
            </button>
        )}
      </div>
      
      {/* Bandeau promo */}
      <div 
          className="w-full h-32 rounded-lg shadow-lg mb-6 flex flex-col items-start justify-end p-4 bg-cover bg-center relative"
          style={{
              backgroundImage: 'url("https://images.unsplash.com/photo-1542826433-2868875560b4?fit=crop&w=800&q=80")',
          }}
      >
          <div className="absolute inset-0 bg-black opacity-30 rounded-lg"></div>

          <p className="text-white z-10 text-xl font-extrabold leading-tight">Découvrez les produits de saison !</p>
          <p className="text-gray-100 z-10 text-sm">Jusqu'à -20% sur les fruits.</p>
      </div>

      {/* Catégories */}
      <h2 className="text-xl font-semibold text-green-800 mb-3">Catégories</h2>
      <div className="flex space-x-3 overflow-x-auto pb-4 mb-4 scrollbar-hide">
        
        <CategoryCard 
            categoryName="Tout"
            onSelect={() => handleCategorySelect(null)}
            isActive={selectedCategoryId === null}
        />
        
        {categories.map(cat => (
            <CategoryCard 
                key={cat.id} 
                categoryName={cat.name} 
                onSelect={() => handleCategorySelect(cat.id)}
                isActive={selectedCategoryId === cat.id} 
            />
        ))}
      </div>
      
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-green-800">
            {selectedCategoryId === null 
                ? (searchTerm ? `Résultats pour "${searchTerm}"` : "Produits Récents") 
                : categories.find(c => c.id === selectedCategoryId)?.name || "Produits Filtrés"}
        </h2>

        <button onClick={() => handleCategorySelect(null)} className="text-green-600 font-medium hover:text-green-700 text-sm">
            Voir tout
        </button>
      </div>
      
      {loading && (
        <div className="text-center p-6 text-green-600 flex items-center justify-center space-x-2">
            <FaSpinner className="animate-spin h-5 w-5 text-green-600" />
            <span>Chargement des produits...</span>
        </div>
      )}
      
      {error && (
        <div className="text-center p-6 text-red-700 border border-red-300 bg-red-50 rounded-lg">
            <strong>Erreur :</strong> {error}
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
            {products.map(product => (
              <AcheteurProductCard 
                  key={product.id} 
                  {...product} 
                  rating={4.5} 
                  image={product.image} 
                  farmerId={product.farmer} // 🚨 PASSAGE DE L'ID FARMER
              />
            ))}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="text-center p-10 text-gray-500 border border-gray-300 bg-white rounded-lg">
            Aucun produit trouvé.
        </div>
      )}

      {/* ⭐⭐⭐ BOUTON FLOTTANT MESSAGERIE ⭐⭐⭐ (Redirige maintenant vers l'interface unifiée) */}
      <button
        onClick={() => navigate("/messages")}
        className="fixed bottom-6 right-6 bg-green-600 text-white p-4 rounded-full shadow-lg text-xl hover:bg-green-700 active:scale-95 transition"
      >
        <FaCommentDots />
      </button>

    </div>
  );
};

export default Accueil;