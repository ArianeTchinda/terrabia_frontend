// src/pages/ConversationList.tsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCommentDots, FaSpinner, FaChevronRight } from 'react-icons/fa';
import { chatService, Conversation, PaginatedResponse } from '../services/api'; 
import { useAuth } from '../context/AuthContext';

const ConversationList: React.FC = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isAuthenticated || !user) {
            navigate('/login');
            return;
        }
        
        const fetchConversations = async () => {
            setLoading(true);
            try {
                // GET /api/chat/conversations/
                const response: PaginatedResponse<Conversation> = await chatService.getConversations();
                setConversations(response.results);
                setError(null);
            } catch (err: any) {
                console.error("Erreur lors du chargement des conversations:", err);
                setError("Impossible de charger vos conversations.");
            } finally {
                setLoading(false);
            }
        };

        fetchConversations();
        
        // Optionnel : recharger les conversations toutes les 30 secondes
        const intervalId = setInterval(fetchConversations, 30000); 
        return () => clearInterval(intervalId);

    }, [isAuthenticated, user, navigate]);

    // Fonction utilitaire pour obtenir le nom de l'interlocuteur
    const getRecipientName = (conv: Conversation): string => {
        // Logique simplifiée: si l'utilisateur est l'acheteur, le destinataire est l'agriculteur (et vice versa)
        // NOTE: Votre API ne donne que les IDs (acheteur, agriculteur) et non les noms des utilisateurs.
        // Si les noms (username) sont disponibles via un autre service (ex: /users/{id}/), on pourrait les afficher ici.
        // Pour l'instant, on affiche l'ID.
        
        if (!user) return "Inconnu";
        
        // Tentative d'afficher l'ID de l'autre partie
        const recipientId = conv.acheteur === user.id ? conv.agriculteur : conv.acheteur;
        return `Utilisateur ID: ${recipientId}`; 
    };

    // Fonction utilitaire pour obtenir le dernier message et le statut non lu
    const getLastMessageInfo = (conv: Conversation) => {
        if (conv.messages.length === 0) {
            return { snippet: "Aucun message.", unreadCount: 0 };
        }
        
        const sortedMessages = [...conv.messages].sort((a, b) => 
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        const latestMessage = sortedMessages[0];
        
        // Compter les messages non lus envoyés par l'autre utilisateur
        const unreadCount = conv.messages.filter(msg => 
            !msg.is_read && msg.sender !== user?.id
        ).length;
        
        const snippet = latestMessage.content.substring(0, 40) + (latestMessage.content.length > 40 ? '...' : '');
        
        return { snippet, unreadCount };
    };

    if (loading) {
        return <div className="p-10 text-center text-green-600"><FaSpinner className="animate-spin mr-2" /> Chargement des messages...</div>;
    }
    
    return (
        <div className="p-4 min-h-screen bg-gray-50">
            <header className="flex items-center mb-6 border-b pb-3">
                <FaArrowLeft className="text-2xl mr-4 text-gray-700 cursor-pointer" onClick={() => navigate(-1)} />
                <h1 className="text-2xl font-bold text-green-900 flex items-center">
                    <FaCommentDots className="mr-2 text-green-600" /> Messagerie
                </h1>
            </header>

            {error && <p className="text-red-500 bg-red-100 p-3 rounded mb-4">{error}</p>}
            
            {conversations.length === 0 ? (
                <div className="text-center p-10 text-gray-500 bg-white rounded-lg shadow">
                    <p className="text-lg mb-4">Vous n'avez pas encore de conversations.</p>
                    <button 
                        onClick={() => navigate('/')}
                        className="text-white bg-green-600 py-2 px-4 rounded-full hover:bg-green-700 transition"
                    >
                        Commencer à chatter avec des agriculteurs
                    </button>
                </div>
            ) : (
                <div className="space-y-3">
                    {conversations.map(conv => {
                        const { snippet, unreadCount } = getLastMessageInfo(conv);
                        const recipientName = getRecipientName(conv);

                        return (
                            <div 
                                key={conv.id}
                                className="flex items-center p-4 bg-white rounded-xl shadow-sm cursor-pointer hover:bg-gray-100 transition"
                                onClick={() => navigate(`/messages/${conv.id}`)}
                            >
                                <div className="relative flex-shrink-0">
                                    <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-white font-bold text-xl">
                                        {recipientName.charAt(0)}
                                    </div>
                                    {unreadCount > 0 && (
                                        <span className="absolute top-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white bg-red-500"></span>
                                    )}
                                </div>
                                
                                <div className="flex-grow ml-4 min-w-0">
                                    <p className="font-bold text-green-900 truncate">{recipientName}</p>
                                    <p className={`text-sm ${unreadCount > 0 ? 'font-semibold text-green-700' : 'text-gray-500'} truncate`}>
                                        {snippet}
                                    </p>
                                </div>
                                
                                <div className="flex items-center ml-auto flex-shrink-0">
                                    {unreadCount > 0 && (
                                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full mr-2">
                                            {unreadCount}
                                        </span>
                                    )}
                                    <FaChevronRight className="text-gray-400 text-sm" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ConversationList;