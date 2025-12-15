// src/services/api.ts (Confirmation de l'envoi du token)
import {jwtDecode} from 'jwt-decode';
const BASE_URL = 'http://127.0.0.1:8000/api';





// ---  INTERFACES CHAT ---
export interface Message { 
    id: number; 
    sender: number; 
    sender_name: string; 
    content: string; 
    timestamp: string; 
    is_read: boolean; 
}

export interface Conversation {
    id: number;
    acheteur: number;
    agriculteur: number;
    created_at: string;
    messages: Message[];
}


export interface User {
    id: number;
    username: string;
    email: string;
    phone: string;
    address: string;
    role: string; // Administrateur, Agriculteur, Acheteur, Livreur
}
    
export interface Category {
    id: number;
    name: string;
    description: string;
    image: string;
    active: boolean;
}

export interface Product {
    id: number;
    farmer: number;
    name: string;
    description: string;
    price: string; // Utiliser string pour les devises
    quantity_available: number;
    image: string;
    category?: number;
}

export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}


export interface AuthResponse {
    access: string;
    refresh: string;
    user: User; 
}

// Interfaces pour le Paiement et l'Achat
export interface Paiement {
    id: number; 
    acheteur: number;
    amount: string;
    date: string;
    status: string; // Ex: "SUCCES"
}

export interface Achat {
    id: number;
    product: number;
    product_name: string;
    quantity: number;
    total_price: string; 
    date: string;
    paiement: number; // ID du paiement associé
}
// src/services/api.ts (Mise à Jour pour le filtrage par /category/{id}/)


export interface AcheteurProfile {
// ... (AcheteurProfile interface inchangée)
    id: number;
    sold: number; 
    user_id: number;
}

export interface Product {
// ... (Product interface inchangée)
    id: number;
    farmer: number;
    name: string;
    description: string;
    price: string; // Utiliser string pour les devises
    quantity_available: number;
    image: string;
    category?: number;
}

export interface Category {
    id: number;
    name: string;
    description: string;
    image: string;
    active: boolean;
    // 🚨 AJOUT/CONFIRMATION: Le backend renvoie la liste des produits ici
    products: Product[]; 
}

export interface PaginatedResponse<T> {
// ... (PaginatedResponse interface inchangée)
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}


export interface AuthResponse {
// ... (AuthResponse interface inchangée)
    access: string;
    refresh: string;
    user: User; 
}

// ... (Interfaces Paiement, Achat, et fonctions isTokenExpired, getAccessToken, apiFetch inchangées)

function isTokenExpired(token: string): boolean {
    try {
        const decoded: { exp: number } = jwtDecode(token); 
        const currentTime = Date.now() / 1000;
        return decoded.exp < currentTime - 60; 
    } catch (e) {
        console.error("Erreur de décodage du token", e);
        return true; 
    }
}

function getUserIdFromToken(): number | null {
    const token = getAccessToken();
    if (!token) return null;
    try {
        const decoded: { user_id: number } = jwtDecode(token); 
        // Assurez-vous que le token contient bien un champ 'user_id' ou 'id'
        return decoded.user_id  || null; 
    } catch (e) {
        console.error("Erreur de décodage du token pour l'ID", e);
        return null; 
    }
}
function getUserNameFromToken(): string | null {
    const token = getAccessToken();
    if (!token) return null;

    try {
        const decoded: any = jwtDecode(token);

        // Le backend doit envoyer un champ comme :
        // { user_id: 3, username: "Jean", role: "Agriculteur", ... }
        return decoded.username || decoded.name || null;

    } catch (e) {
        console.error("Erreur extraction username du token", e);
        return null;
    }
}


function getAccessToken(): string | null {
    return localStorage.getItem('access_token');
}

export async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {},
    skipAuth: boolean = false 
): Promise<T> {
    
    const token = getAccessToken();
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (!skipAuth && token) {
        headers['Authorization'] = `Bearer ${token}`; 
    }
    
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 204) {
        return null as T;
    }
    
    let data: any;
    try {
        data = await response.json();
    } catch (e) {
        data = { detail: response.statusText || 'Erreur serveur sans format JSON' };
    }

    if (!response.ok) {
        const error = new Error(data.detail || response.statusText);
        // @ts-ignore
        error.response = data; 
        throw error;
    }

    return data as T;
}


// Fonctions d'authentification spécifiques
export const authService = {
// ... (authService inchangé)
    /** Authentification: POST /api/login/ */
    login: async (credentials: any): Promise<AuthResponse> => {
        const response = await apiFetch<AuthResponse>('/login/', {
            method: 'POST',
            body: JSON.stringify(credentials),
        }, true); 

        if (response.access) {
            localStorage.setItem('access_token', response.access);
        }
        if (response.refresh) {
            localStorage.setItem('refresh_token', response.refresh);
        }

        return response; 
    },

    /** Inscription: POST /api/users/register/ */
    register: (userData: any): Promise<User> => {
        return apiFetch<User>('/users/register/', {
            method: 'POST',
            body: JSON.stringify(userData),
        }, true);
    },
    
    /** Récupérer les infos utilisateur via le token */
  getMe: (): Promise<User> => {
        const userId = getUserIdFromToken();
        
        if (!userId) {
            // Rejeter si aucun ID n'est trouvé, cela sera capturé dans AuthContext
            return Promise.reject(new Error("Token invalide ou manquant pour récupérer l'ID utilisateur."));
        }
        
        // 🚨 NOUVELLE ROUTE UTILISÉE : GET /api/users/{id}/
        return apiFetch<User>(`/users/${userId}/`); 
    },
    /** NOUVEAU : Mise à jour du profil utilisateur : PATCH /api/users/{id}/ */
    updateProfile: (userId: number, updateData: Partial<User & { password?: string }>): Promise<User> => {
        return apiFetch<User>(`/users/${userId}/`, {
            method: 'PATCH',
            body: JSON.stringify(updateData),
        });
    },
};

// Fonctions pour les produits (Achats, Agriculteur)
export const productsService = {
    /** MODIFIÉ : Liste des produits publics (SANS FILTRE DE CATÉGORIE DIRECT) : GET /api/products/
     * Le filtre de recherche est maintenu.
     */
    getPublicProducts: (
        limit: number = 50, 
        offset: number = 0, 
        search: string = ''
    ): Promise<PaginatedResponse<Product>> => {
        
        let url = `/products/?limit=${limit}&offset=${offset}`;

        if (search) {
            url += `&search=${search}`;
        }
        
        return apiFetch<PaginatedResponse<Product>>(url);
    },

    /** NOUVEAU : Récupérer les détails d'une catégorie ET ses produits.
     * Route utilisée : GET /api/category/{id}/
     */
    getProductsByCategory: (id: number): Promise<Category> => {
        return apiFetch<Category>(`/category/${id}/`);
    },

    /** Détail d'un produit : GET /api/products/{id}/ */
    getProductDetails: (id: number): Promise<Product> => {
        return apiFetch<Product>(`/products/${id}/`);
    },
    
    /** Liste des catégories : GET /api/category/ */
    getCategories: (): Promise<PaginatedResponse<Category>> => {
        return apiFetch<PaginatedResponse<Category>>('/category/');
    },
};



export const farmerService = {
    /** Liste des produits de l'agriculteur : GET /api/farmer/products/ */
    getFarmerProducts: (): Promise<PaginatedResponse<Product>> => {
        return apiFetch<PaginatedResponse<Product>>('/farmer/products/');
    },

    /** Ajouter un produit : POST /api/farmer/products/ */
    addProduct: (productData: any): Promise<Product> => {
        console.log("Ajout du produit", productData); 
        return apiFetch<Product>('/farmer/products/', {
            method: 'POST',
            body: JSON.stringify(productData),
        });
    },

   /** Modifier un produit : PUT/PATCH /api/farmer/products/{id}/ */
    updateProduct: (id: string, productData: any): Promise<Product> => {
        return apiFetch<Product>(`/farmer/products/${id}/`, {
            method: 'PATCH', 
            body: JSON.stringify(productData),
        });
    },

    /** Supprimer un produit : DELETE /api/farmer/products/{id}/ */
    deleteProduct: (id: string): Promise<null> => {
        return apiFetch<null>(`/farmer/products/${id}/`, {
            method: 'DELETE',
        });
    },
};

export const cartService = {
    /** Ajouter un article au panier : POST /api/orders/panier/add/ */
    addItemToCart: (productId: number, quantity: number): Promise<any> => {
        return apiFetch<any>('/orders/panier/add/', {
            
            method: 'POST',
            body: JSON.stringify({ product_id: productId, quantity: quantity }),
        });
    },
    
    /** Voir le panier de l'utilisateur : GET /api/orders/panier/ */
    getCart: (): Promise<any> => {
        return apiFetch<any>('/orders/panier/');
    },
    
    /** Retirer un article du panier : DELETE /api/orders/panier-items/{id}/ */
    removeItemFromCart: (itemId: string): Promise<null> => {
        return apiFetch<null>(`/orders/panier-items/${itemId}/`, {
            method: 'DELETE',
        });
    },

    /** Créer l'objet Paiement/Transaction : POST /api/orders/checkout/process/ (via le service) */
    createPayment: (amount: number, status: string = 'SUCCES'): Promise<Paiement> => {
        const body: any = { 
            amount: amount.toFixed(2), 
            status: status,
        };
        
        // Cible l'action @action(detail=False, methods=["post"]) def process du CheckoutViewSet
        return apiFetch<Paiement>('/orders/checkout/process/', {
            method: 'POST',
            body: JSON.stringify(body),
        });
    },

    /** Créer une ligne d'Achat (souvent intégré dans le service checkout) */
   // Récupérer tous les achats de l'utilisateur
        getAchats: (): Promise<Achat[]> => {
            return apiFetch<Achat[]>('/orders/achats/');
        },


    /** Récupérer le solde et le profil de l'acheteur : GET /api/acheteur/profile/me/ */
    getAcheteurProfile: (): Promise<AcheteurProfile> => {
        return apiFetch<AcheteurProfile>('/acheteur/profile/me/'); 
    },
    
    /** Mettre à jour le solde (rechargement) : PATCH /api/acheteur/profile/me/ */
    updateAcheteurSold: (newSoldAmount: number): Promise<AcheteurProfile> => {
        return apiFetch<AcheteurProfile>('/acheteur/profile/me/', {
            method: 'PATCH',
            body: JSON.stringify({ sold: newSoldAmount.toFixed(2) }), 
        });
    },
};

// --- ⭐ SERVICES CHAT ⭐ ---
export const chatService = {
    /** GET /api/chat/conversations/ : Récupérer la liste des conversations de l'utilisateur. */
    getConversations: (limit: number = 10, offset: number = 0): Promise<PaginatedResponse<Conversation>> => {
        return apiFetch<PaginatedResponse<Conversation>>(`/chat/conversations/?limit=${limit}&offset=${offset}`);
    },
    
    /** POST /api/chat/conversations/ : Créer une nouvelle conversation entre acheteur et agriculteur. */
    createConversation: (acheteurId: number, agriculteurId: number): Promise<Conversation> => {
        return apiFetch<Conversation>('/chat/conversations/', {
            method: 'POST',
            body: JSON.stringify({ acheteur: acheteurId, agriculteur: agriculteurId }),
        });
    },

    /** GET /api/chat/conversations/{id}/ : Récupérer le détail d'une conversation. */
    getConversationById: (id: number): Promise<Conversation> => {
        return apiFetch<Conversation>(`/chat/conversations/${id}/`);
    },
    
    /** POST /api/chat/conversations/{id}/send_message/ : Envoyer un message dans une conversation existante. */
    sendMessage: (conversationId: number, content: string): Promise<Conversation> => {
        // Le backend doit utiliser le token pour déterminer le sender.
        return apiFetch<Conversation>(`/chat/conversations/${conversationId}/send_message/`, {
            method: 'POST',
            body: JSON.stringify({ content: content }), // Le corps attend 'content' uniquement (d'après l'API POST /api/chat/messages/)
        });
    },

    /** PATCH /api/chat/messages/{id}/read/ : Marquer un message comme lu. */
    markMessageAsRead: (messageId: number): Promise<Message> => {
        return apiFetch<Message>(`/chat/messages/${messageId}/read/`, {
            method: 'PATCH',
            body: JSON.stringify({}),
        });
    }
};

export const adminService = {
    /** Liste des utilisateurs (pour le dashboard admin) : GET /api/admin/users/ */
    getAdminUsers: (): Promise<PaginatedResponse<User>> => {
        return apiFetch<PaginatedResponse<User>>('/admin/users/');
    },
};