import { useState } from 'react';
import type { Message } from '../types/message';
import { MessageCard } from './MessageCard';

interface MessageListProps {
   messages: Message[];
   isLoading: boolean;
   error: string | null;
}

export function MessageList({ messages, isLoading, error }: MessageListProps) {
   const [searchQuery, setSearchQuery] = useState('');
   const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

   const filteredMessages = messages
      .filter((msg) =>
         msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
         msg.author.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
         const dateA = new Date(`${a.date} ${a.timestamp}`).getTime();
         const dateB = new Date(`${b.date} ${b.timestamp}`).getTime();
         return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });

   const toggleSort = () => {
      setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
   };

   if (isLoading) {
      return (
         <div className="flex items-center justify-center py-12">
            <div className="text-gray-400 animate-pulse">Loading messages...</div>
         </div>
      );
   }

   if (error) {
      return (
         <div className="border border-red-500/50 bg-red-500/10 p-4 text-red-400">
            <p className="font-bold">Error fetching messages</p>
            <p className="text-sm mt-1">{error}</p>
         </div>
      );
   }

   return (
      <div className="space-y-4">
         {/* Search and Sort */}
         <div className="flex items-center border border-gray-700 p-3">
            <input
               type="text"
               placeholder="Search"
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none"
            />
            <button
               onClick={toggleSort}
               className="text-gray-400 hover:text-white transition-colors"
            >
               Sort {sortOrder === 'desc' ? '↓' : '↑'}
            </button>
         </div>

         {/* Messages */}
         <div className="space-y-4">
            {filteredMessages.length === 0 ? (
               <div className="text-gray-500 text-center py-8">
                  No messages found
               </div>
            ) : (
               filteredMessages.map((message) => (
                  <MessageCard key={message.id} message={message} />
               ))
            )}
         </div>
      </div>
   );
}
