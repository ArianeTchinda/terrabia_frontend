// src/pages/AjouterProduit.tsx (Version Optimisée)
import React, { useState, useEffect } from 'react';
import { FaImage, FaArrowLeft, FaSpinner } from 'react-icons/fa';
import { farmerService, productsService, Category } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 

const AjouterProduit: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); 
  
  const [formData, setFormData] = useState({
    name: '', quantity_available: '0', price: '', description: '', 
    // Initialiser category à une chaîne vide pour que l'option "Sélectionner" soit choisie par défaut
    category: '', 
    image: '', 
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(true); 
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
        setCategoryLoading(true);
        setError('');
        try {
            const data = await productsService.getCategories();
            setCategories(data.results.filter(cat => cat.active)); 
        } catch (err: any) {
            const message = err.response && err.response.detail 
                ? `Erreur de chargement des catégories : ${err.response.detail}`
                : "Impossible de charger les catégories. Veuillez vous connecter.";
            setError(message);
        } finally {
            setCategoryLoading(false);
        }
    };
    fetchCategories();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    if (!user || !user.id) {
        setError("Impossible d'identifier l'agriculteur. Veuillez vous reconnecter.");
        setLoading(false);
        return;
    }
    
    const categoryId = Number(formData.category);
    
    // Vérification de la Catégorie : S'assurer que le nombre est > 0
    if (!categoryId || isNaN(categoryId) || categoryId < 1) {
        setError("Veuillez sélectionner une catégorie valide pour le produit.");
        setLoading(false);
        return;
    }
    
    // Le farmer est le user.id
    const productPayload = {
        farmer: user.id, 
        name: formData.name,
        description: formData.description,
        // Assurer que le prix est envoyé comme une chaîne si le backend l'attend ainsi
        price: formData.price, 
        quantity_available: Number(formData.quantity_available),
        // Utilise l'URL fournie ou un placeholder
        image: formData.image || "https://via.placeholder.com/150", 
        // 💡 Envoi de l'ID de catégorie casté en nombre
        category: categoryId, 
    };
    
    console.log("Payload envoyé :", productPayload); // Pour confirmer les données envoyées

    try {
        await farmerService.addProduct(productPayload);
        alert('Produit ajouté avec succès !');
        navigate('/vendeur/produits');
    } catch (err: any) {
        // Le backend renvoie souvent les erreurs de validation dans la réponse JSON
        const message = err.response ? Object.values(err.response).flat().join(' | ') : "Erreur réseau ou ajout refusé.";
        setError(message);
        // Si l'erreur DRF contient "category", nous savons que c'est un problème de validation
        if (err.response && (err.response.category || message.includes("category"))) {
            setError("Erreur de validation de la catégorie. Le backend n'accepte pas l'ID fourni ou l'attend comme un objet. Veuillez vérifier votre sérialiseur Django.");
        }
        console.error("Add Product Error:", err);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-full bg-white p-6 rounded-xl shadow-lg -mt-4">
      
      <header className="flex items-center mb-6">
        <FaArrowLeft className="text-2xl mr-4 text-gray-700 cursor-pointer" onClick={() => navigate(-1)} />
        <h1 className="text-xl font-bold text-green-900">Ajouter un produit</h1>
      </header>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {user?.id && <p className="text-sm text-green-700">Agriculteur ID (Farmer) : **{user.id}**</p>} 
        {error && <p className="text-red-500 bg-red-100 p-3 rounded-lg text-sm">{error}</p>}

        {/* Nom du produit */}
        <label className="block">
          <span className="text-gray-700 font-medium">Entrez le nom du produit</span>
          <input 
            type="text" 
            name="name"
            placeholder="Tomate"
            value={formData.name}
            onChange={handleChange}
            required
            disabled={loading}
            className="mt-2 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>

        {/* Quantité disponible */}
        <label className="block">
          <span className="text-gray-700 font-medium">Entrez la quantité disponible</span>
          <input 
            type="number" 
            name="quantity_available"
            placeholder="quantité"
            value={formData.quantity_available}
            onChange={handleChange}
            required
            disabled={loading}
            className="mt-2 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>
          
        {/* Prix du produit */}
        <label className="block">
          <span className="text-gray-700 font-medium">Entrez le prix du produit (ex: 500.50)</span>
          <input 
            type="text" 
            name="price"
            placeholder="prix"
            value={formData.price}
            onChange={handleChange}
            required
            disabled={loading}
            className="mt-2 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>

        {/* Catégorie du produit */}
        <label className="block">
          <span className="text-gray-700 font-medium">Selectionnez la catégorie du produit</span>
          <select 
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            disabled={loading || categoryLoading || categories.length === 0}
            className="mt-2 block w-full border border-gray-300 rounded-lg p-3 bg-white focus:ring-green-500 focus:border-green-500 text-gray-800"
          >
            <option value="" disabled>
                {categoryLoading ? "Chargement..." : "Sélectionner une catégorie"}
            </option>
            {categories.map(cat => (
                // 🚨 ASSUREZ-VOUS QUE value EST UN NOMBRE (l'ID)
                <option key={cat.id} value={cat.id}>{cat.name}</option> 
            ))}
          </select>
            {categoryLoading && <FaSpinner className="animate-spin text-green-500 mt-2" />}
        </label>
        
        {/* Description du produit */}
        <label className="block">
          <span className="text-gray-700 font-medium">Entrez la description du produit</span>
          <textarea
            name="description"
            placeholder="description ..."
            rows={4}
            value={formData.description}
            onChange={handleChange}
            disabled={loading}
            className="mt-2 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>
        
        {/* URL de l'image */}
        <label className="block">
          <span className="text-gray-700 font-medium">URL de l'image du produit (Optionnel)</span>
          <input 
            type="url" // Utiliser type="url" pour une meilleure validation client
            name="image"
            placeholder="https://images.monsite.com/carrotes.jpg"
            value={formData.image}
            onChange={handleChange}
            disabled={loading}
            className="mt-2 block w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
          />
        </label>
        
        {/* Bouton de soumission */}
        <button 
          type="submit"
          // Désactiver si pas de catégorie sélectionnée
          disabled={loading || categoryLoading || categories.length === 0 || !formData.category} 
          className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-300 disabled:bg-gray-400"
        >
          {loading ? 'Validation en cours...' : 'Valider l\'ajout'}
        </button>
      </form>
    </div>
  );
};

export default AjouterProduit;