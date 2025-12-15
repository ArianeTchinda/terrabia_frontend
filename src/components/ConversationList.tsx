// src/components/ConversationList.tsx

import React from 'react';

interface Conversation {
  id: number;
  name: string;
  lastMessage: string;
  time: string;
}

interface ConversationListProps {
  conversations: Conversation[];
  onSelect: (id: number) => void;
}

const ConversationList: React.FC<ConversationListProps> = ({ conversations, onSelect }) => {
  return (
    <div className="conversation-list">
      <h3>Mes Conversations</h3>
      {conversations.map(conv => (
        <div 
          key={conv.id} 
          className="conversation-item"
          onClick={() => onSelect(conv.id)}
        >
          <div className="user-info">
            <strong>{conv.name}</strong>
            <small>{conv.time}</small>
          </div>
          <p className="last-message">{conv.lastMessage}</p>
        </div>
      ))}
    </div>
  );
};

export default ConversationList;