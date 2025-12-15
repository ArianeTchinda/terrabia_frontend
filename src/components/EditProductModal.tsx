// src/components/EditProductModal.tsx
import React, { useState, useEffect } from 'react';
import { Product, Category, farmerService, productsService } from '../services/api';

interface EditProductModalProps {
    product: Product; // Produit à modifier
    onClose: () => void;
    onSave: (updatedProduct: Product) => void;
}

const EditProductModal: React.FC<EditProductModalProps> = ({ product, onClose, onSave }) => {
    // 💡 État local pour le formulaire, initialisé avec les données du produit
    const [formData, setFormData] = useState({
        name: product.name,
        description: product.description || '',
        price: product.price,
        quantity_available: String(product.quantity_available),
        image: product.image || '',
        category: String(product.category || ''), // ID de la catégorie
    });
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string>('');

    // Charger la liste des catégories au montage
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await productsService.getCategories();
                setCategories(data.results);
            } catch (err) {
                console.error("Erreur lors du chargement des catégories", err);
                setError("Impossible de charger les catégories.");
            }
        };
        fetchCategories();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price).toFixed(2),
                quantity_available: parseInt(formData.quantity_available, 10),
                category: parseInt(formData.category, 10),
                // farmer: product.farmer (Laissez le backend gérer le farmer)
            };
            
            // 🚨 Appel API pour mettre à jour le produit
            const updatedProduct = await farmerService.updateProduct(String(product.id), payload);
            
            onSave(updatedProduct); // Notifier le parent de la réussite
            onClose();

        } catch (err: any) {
            console.error("Erreur de modification:", err);
            setError(err.response?.name?.[0] || err.response?.detail || "Échec de la mise à jour du produit.");
        } finally {
            setLoading(false);
        }
    };

    // Style de la modale
    const modalClasses = "fixed inset-0 z-50 overflow-y-auto";
    const overlayClasses = "fixed inset-0 bg-black opacity-50";
    const contentClasses = "relative bg-white w-full max-w-lg mx-auto mt-20 p-6 rounded-lg shadow-2xl";

    return (
        <div className={modalClasses}>
            <div className={overlayClasses} onClick={onClose}></div>
            
            <div className={contentClasses}>
                <h2 className="text-2xl font-bold text-green-700 mb-4">Modifier : {product.name}</h2>
                
                {error && <p className="text-red-600 mb-3 p-2 bg-red-100 rounded">{error}</p>}
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Nom du produit */}
                    <label className="block">
                        <span className="text-gray-700">Nom du produit</span>
                        <input 
                            type="text" 
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 focus:ring-opacity-50 p-2"
                            required
                        />
                    </label>

                    {/* Catégorie */}
                    <label className="block">
                        <span className="text-gray-700">Catégorie</span>
                        <select 
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 focus:ring-opacity-50 p-2"
                            required
                        >
                            <option value="">Sélectionner une catégorie</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    {/* Prix */}
                    <label className="block">
                        <span className="text-gray-700">Prix (Fcfa)</span>
                        <input 
                            type="number" 
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 focus:ring-opacity-50 p-2"
                            required
                            step="0.01"
                        />
                    </label>

                    {/* Quantité disponible */}
                    <label className="block">
                        <span className="text-gray-700">Quantité disponible</span>
                        <input 
                            type="number" 
                            name="quantity_available"
                            value={formData.quantity_available}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 focus:ring-opacity-50 p-2"
                            required
                        />
                    </label>
                    
                    {/* Description */}
                    <label className="block">
                        <span className="text-gray-700">Description</span>
                        <textarea 
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={3}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 focus:ring-opacity-50 p-2"
                        />
                    </label>
                    
                    {/* Image URL */}
                    <label className="block">
                        <span className="text-gray-700">Image URL</span>
                        <input 
                            type="url" 
                            name="image"
                            value={formData.image}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 focus:ring-opacity-50 p-2"
                        />
                    </label>

                    {/* Boutons d'action */}
                    <div className="flex justify-end space-x-3 pt-4">
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition"
                            disabled={loading}
                        >
                            Annuler
                        </button>
                        <button 
                            type="submit" 
                            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition disabled:opacity-50"
                            disabled={loading}
                        >
                            {loading ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProductModal;