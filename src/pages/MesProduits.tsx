// src/pages/MesProduits.tsx (FINAL)
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaPlus, FaTag } from 'react-icons/fa';
import { farmerService, Product } from '../services/api'; 
import { useAuth } from '../context/AuthContext';
import EditProductModal from '../components/EditProductModal'; // 🚨 NOUVEL IMPORT

// Composant réutilisable pour une carte produit
// (Le code de ProductCard reste le même)
const ProductCard: React.FC<{ product: Product, onEdit: (id: number) => void }> = ({ product, onEdit }) => (
    <div className="bg-white rounded-xl shadow-lg p-3 mb-4 flex border border-gray-200">
        
        {/* Colonne Gauche (Image) */}
        <img 
            src={product.image || `https://via.placeholder.com/120x150?text=${product.name.charAt(0)}`} 
            alt={product.name} 
            className="w-24 h-32 object-cover rounded-lg mr-4 flex-shrink-0" 
        />
        
        {/* Colonne Droite (Détails) */}
        <div className="flex-grow flex flex-col justify-between">
            <div>
                <div className="flex justify-between items-start mb-1">
                    <strong className="text-lg font-bold text-green-800">{product.name}</strong> 
                    <span className="text-md font-semibold text-green-800">{product.quantity_available} unités</span>
                </div>
                
                <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-500 flex items-center">
                        <FaTag className="mr-1 text-yellow-600" size={12} /> 
                        Catégorie : {product.category ? product.category : 'Non spécifié'}
                    </span>
                    <span className="text-xl font-extrabold text-green-600">{product.price} Fcfa</span>
                </div>
                
                <p className="text-xs text-gray-600 mt-1 line-clamp-3">
                    {product.description || "Description non disponible."}
                </p>
            </div>
            
            <button 
                onClick={() => onEdit(product.id)}
                className="self-end mt-2 px-4 py-1 bg-yellow-500 text-green-900 text-sm font-semibold rounded-lg shadow-md hover:bg-yellow-600 transition duration-150"
            >
                Modifier
            </button>
        </div>
    </div>
);


const MesProduits: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState(''); 
  

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
        try {
            const data = await farmerService.getFarmerProducts();
            setProducts(data.results);
            console.log("Produits récupérés:", data.results);
        } catch (err) {
            setError("Échec du chargement de vos produits.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    
    if(user && user.role.toLowerCase() === 'agriculteur') {
        fetchProducts();
    }
  }, [user]);

 
  const handleEditProduct = (productId: number) => {
      const product = products.find(p => p.id === productId);
      if (product) {
          setProductToEdit(product);
          setIsModalOpen(true);
      }
      // Si on veut passer par une page séparée: navigate(`/vendeur/modifier-produit/${productId}`);
  };

  // 🚨 Fonction pour mettre à jour la liste après une modification réussie
  const handleSaveProduct = (updatedProduct: Product) => {
      setProducts(prevProducts => prevProducts.map(p => 
          p.id === updatedProduct.id ? updatedProduct : p
      ));
  };


  // Logique de recherche côté Frontend (inchangée)
  const filteredProducts = useMemo(() => {
    if (!searchTerm) {
      return products;
    }
    const lowerCaseSearch = searchTerm.toLowerCase();
    return products.filter(product => 
      product.name.toLowerCase().includes(lowerCaseSearch) ||
      (product.description && product.description.toLowerCase().includes(lowerCaseSearch))
    );
  }, [products, searchTerm]);


  return (
    <div className="min-h-full p-4">
      
      {/* En-tête (inchangé) */}
      <div className="mb-6 p-4 bg-green-600 text-white rounded-xl shadow-lg">
        <h1 className="text-2xl">Bonjour <span className="font-semibold">{user?.username || "Agriculteur"}</span></h1>
        <p className="text-md font-medium">De nouveaux produits à vendre ?</p>
      </div>
      
      <div className="mb-6 p-4 bg-green-500 text-white rounded-xl shadow-lg">
        <p className="text-sm font-bold">Mes produits</p>
      </div>
      
      {/* Barre de recherche (inchangée) */}
      <div className="flex items-center bg-white p-3 rounded-lg shadow-inner mb-6 border border-gray-200">
        <FaSearch className="text-gray-400 mr-3" />
        <input 
          type="text" 
          placeholder="Rechercher un produit" 
          className="w-full text-gray-700 focus:outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading && <p className="text-center text-gray-500">Chargement des produits...</p>}
      {error && <p className="text-center text-red-500">{error}</p>}

      <div className="space-y-4">
        {filteredProducts.length === 0 && !loading && !error && searchTerm === '' ? (
            <p className="text-center text-gray-600">Vous n'avez pas encore de produits en vente.</p>
        ) : filteredProducts.length === 0 && !loading && searchTerm !== '' ? (
            <p className="text-center text-gray-600">Aucun produit trouvé pour "{searchTerm}".</p>
        ) : (
            filteredProducts.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onEdit={handleEditProduct} 
              />
            ))
        )}
      </div>

      {/* Bouton Ajouter un produit (inchangé) */}
      <button 
        onClick={() => navigate('/vendeur/ajouter-produit')} 
        className="fixed bottom-20 right-8 p-4 bg-yellow-500 text-green-900 font-semibold rounded-full shadow-2xl hover:bg-yellow-600 transition duration-300 z-40"
      >
        <FaPlus className="text-2xl" />
      </button>

      {/* 🚨 Modale de modification */}
      {isModalOpen && productToEdit && (
          <EditProductModal 
              product={productToEdit}
              onClose={() => setIsModalOpen(false)}
              onSave={handleSaveProduct}
          />
      )}
    </div>
  );
};

export default MesProduits;