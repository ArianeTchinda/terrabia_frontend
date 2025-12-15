// src/pages/MessagerieUnified.tsx — Version avec Thème Clair / Sombre

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
    FaArrowLeft, FaCommentDots, FaSpinner, 
    FaPhoneAlt, FaCheckDouble, FaPaperPlane, 
    FaUserCircle 
} from 'react-icons/fa';

import { chatService, Conversation, PaginatedResponse } from '../services/api';
import { useAuth } from '../context/AuthContext';


// -----------------------------------------------------
// 📦 COMPOSANT ENFANT: ChatView
// -----------------------------------------------------

interface ChatViewProps {
    conversation: Conversation;
    recipientName: string;
    onMessageSent: () => void;
    theme: "light" | "dark";
}

const ChatView: React.FC<ChatViewProps> = ({ conversation, recipientName, onMessageSent, theme }) => {
    const { user } = useAuth();
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation.messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        const content = input.trim();
        if (!content || !user) return;

        setInput('');
        setSending(true);

        try {
            await chatService.sendMessage(conversation.id, content);
            onMessageSent();
        } catch (err) {
            alert("Impossible d'envoyer le message.");
            setInput(content);
        } finally {
            setSending(false);
        }
    };

    const messages = [...conversation.messages].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    return (
        <div className={`flex flex-col h-full ${theme === "dark" ? "bg-gray-900 text-white" : "bg-white text-black"}`}>
            
            {/* HEADER */}
            <header className={`flex justify-between items-center p-4 border-b 
                ${theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}
            `}>
                <div className="flex items-center space-x-3">
                    <FaUserCircle className="text-3xl text-green-500" />
                    <h2 className="text-lg font-bold">{recipientName}</h2>
                </div>
                <button className="text-green-500 hover:text-green-600">
                    <FaPhoneAlt />
                </button>
            </header>

            {/* MESSAGES */}
            <div className={`flex-grow overflow-y-auto p-4 space-y-4 
                ${theme === "dark" ? "bg-gray-900" : "bg-gray-100"}
            `}>
                {messages.map((msg) => {
                    const isSender = msg.sender === user?.id;
                    const time = new Date(msg.timestamp).toLocaleTimeString("fr-FR", {
                        hour: "2-digit", minute: "2-digit",
                    });

                    return (
                        <div key={msg.id} className={`flex ${isSender ? 'justify-end' : 'justify-start'}`}>
                            <div className={`
                                max-w-xs lg:max-w-md px-4 py-2 rounded-xl shadow-md 
                                ${isSender 
                                    ? theme === "dark"
                                        ? "bg-green-700 text-white rounded-br-none"
                                        : "bg-green-600 text-white rounded-br-none"
                                    : theme === "dark"
                                        ? "bg-gray-800 text-gray-100 border border-gray-700 rounded-tl-none"
                                        : "bg-white text-gray-800 border border-gray-200 rounded-tl-none"
                                }
                            `}>
                                <p className="text-sm break-words">{msg.content}</p>

                                <div className={`text-xs mt-1 flex items-center ${isSender ? "justify-end" : "justify-start"}`}>
                                    {time}
                                    {isSender && (
                                        <FaCheckDouble className={`ml-1 text-xs ${
                                            msg.is_read ? "text-blue-300" : "text-green-200"
                                        }`} />
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* INPUT */}
            <form 
                onSubmit={handleSend}
                className={`p-4 border-t flex items-center space-x-3 
                    ${theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}
                `}
            >
                <input
                    type="text"
                    className={`flex-grow p-3 rounded-full border 
                        ${theme === "dark"
                            ? "bg-gray-700 text-white border-gray-600 focus:ring-2 focus:ring-green-500"
                            : "bg-white text-black border-gray-300 focus:ring-2 focus:ring-green-500"
                        }
                    `}
                    placeholder="Écrire un message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={sending}
                />

                <button 
                    type="submit"
                    disabled={!input.trim() || sending}
                    className={`p-3 rounded-full text-white 
                        ${sending ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"}
                    `}
                >
                    {sending ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                </button>
            </form>
        </div>
    );
};




// -----------------------------------------------------
// 🌳 COMPOSANT PARENT: Messagerie Unified
// -----------------------------------------------------

const MessagerieUnified: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { user, isAuthenticated } = useAuth();

    const [theme, setTheme] = useState<"light" | "dark">("light");

    const toggleTheme = () => {
        setTheme(t => t === "light" ? "dark" : "light");
    };

    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConvId, setSelectedConvId] = useState<number | null>(null);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [loadingList, setLoadingList] = useState(true);
    const [errorList, setErrorList] = useState<string | null>(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        const convIdParam = searchParams.get('convId');
        if (convIdParam) setSelectedConvId(Number(convIdParam));
    }, [searchParams]);

    const fetchConversationsAndDetails = useCallback(async () => {
        if (!isAuthenticated || !user) return;

        try {
            const response: PaginatedResponse<Conversation> = await chatService.getConversations();
            setConversations(response.results);
            setLoadingList(false);

            const currentConvId = selectedConvId || (response.results[0]?.id ?? null);

            if (currentConvId) {
                setSelectedConvId(currentConvId);
                const details = await chatService.getConversationById(currentConvId);
                setSelectedConversation(details);

                details.messages.filter(m =>
                    !m.is_read && m.sender !== user.id
                ).forEach(async (m) => await chatService.markMessageAsRead(m.id));
            }
        } catch {
            setErrorList("Impossible de charger vos conversations.");
            setLoadingList(false);
        }
    }, [isAuthenticated, user, selectedConvId, refreshTrigger]);

    useEffect(() => {
        fetchConversationsAndDetails();
        const interval = setInterval(fetchConversationsAndDetails, 5000);
        return () => clearInterval(interval);
    }, [fetchConversationsAndDetails]);


    const handleSelectConversation = (id: number) => {
        setSelectedConvId(id);
        setSearchParams({ convId: String(id) });
    };

    const getRecipientName = (conv: Conversation): string => {
        if (!user) return "Inconnu";

        const recipientId = conv.acheteur === user.id ? conv.agriculteur : conv.acheteur;

        const lastMsgFromRecipient = conv.messages.find(m =>
            m.sender === recipientId && m.sender_name
        );

        return lastMsgFromRecipient?.sender_name || `Utilisateur ${recipientId}`;
    };


    const getLastMessageInfo = (conv: Conversation) => {
        if (conv.messages.length === 0)
            return { snippet: "Aucun message.", unreadCount: 0 };

        const latest = [...conv.messages].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )[0];

        const unreadCount = conv.messages.filter(m =>
            !m.is_read && m.sender !== user?.id
        ).length;

        return {
            snippet: latest.content.substring(0, 40) + (latest.content.length > 40 ? "..." : ""),
            unreadCount,
        };
    };


    if (!isAuthenticated) return <div className="p-10">Redirection...</div>;


    return (
        <div className={`flex h-screen w-full transition 
            ${theme === "dark" ? "bg-gray-900 text-black" : "bg-white text-black"}
        `}>

            {/* SIDEBAR */}
            <div className={`w-full md:w-1/3 border-r flex flex-col 
                ${theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}
            `}>
                
                <header className="flex items-center justify-between p-4 border-b border-gray-500">
                    <div className="flex items-center">
                        <FaArrowLeft 
                            className="text-xl mr-3 cursor-pointer" 
                            onClick={() => navigate('/accueil')}
                        />
                        <h1 className="text-xl font-bold flex items-center">
                            <FaCommentDots className="mr-2 text-green-500" /> Discussions
                        </h1>
                    </div>

                    <button 
                        onClick={toggleTheme}
                        className="px-3 py-1 rounded-full bg-gray-300 dark:bg-gray-600"
                    >
                        {theme === "light" ? "🌙" : "☀️"}
                    </button>
                </header>

                {loadingList && <div className="p-4 text-center"><FaSpinner className="animate-spin" /> Chargement...</div>}
                {errorList && <p className="text-red-500 bg-red-100 p-3 m-4 rounded">{errorList}</p>}

                <div className="overflow-y-auto flex-grow space-y-1">
                    {conversations.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">Aucune conversation.</div>
                    ) : (
                        conversations.map(conv => {
                            const { snippet, unreadCount } = getLastMessageInfo(conv);
                            const name = getRecipientName(conv);

                            const isActive = conv.id === selectedConvId;

                            return (
                                <div 
                                    key={conv.id}
                                    onClick={() => handleSelectConversation(conv.id)}
                                    className={`flex items-center p-3 cursor-pointer transition 
                                        ${isActive 
                                            ? "bg-green-100 dark:bg-green-900 border-l-4 border-green-500" 
                                            : theme === "dark" 
                                                ? "hover:bg-gray-700" 
                                                : "hover:bg-gray-50"
                                        }
                                    `}
                                >
                                    <FaUserCircle className="w-10 h-10 text-gray-400" />
                                    
                                    <div className="flex-grow ml-3 min-w-0">
                                        <p className="font-bold truncate">{name}</p>
                                        <p className={`text-sm truncate ${unreadCount > 0 ? "font-semibold text-green-600" : ""}`}>
                                            {snippet}
                                        </p>
                                    </div>

                                    {unreadCount > 0 && (
                                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                            {unreadCount}
                                        </span>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* CHAT VIEW */}
            <div className="w-full md:w-2/3 flex-grow">
                {selectedConversation ? (
                    <ChatView 
                        conversation={selectedConversation}
                        recipientName={getRecipientName(selectedConversation)}
                        onMessageSent={() => setRefreshTrigger(r => r + 1)}
                        theme={theme}
                    />
                ) : (
                    <div className="h-full flex items-center justify-center bg-gray-200 dark:bg-gray-900">
                        <div className="text-center text-gray-500">
                            <h2 className="text-xl font-semibold">Sélectionnez une conversation</h2>
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
};

export default MessagerieUnified;
