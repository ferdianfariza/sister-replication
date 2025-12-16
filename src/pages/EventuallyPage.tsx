import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Navbar } from '../components/Navbar';
import { NodeBadge } from '../components/NodeBadge';
import { MessageList } from '../components/MessageList';
import { RefreshButton } from '../components/RefreshButton';
import { API_CONFIG } from '../config/api';
import type { Message } from '../types/message';

export function EventuallyPage() {
   const [messages, setMessages] = useState<Message[]>([]);
   const [isLoading, setIsLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   const fetchMessages = useCallback(async () => {
      setIsLoading(true);
      setError(null);

      try {
         const response = await axios.get<Message[]>(API_CONFIG.EVENTUALLY.MESSAGES_ENDPOINT);
         setMessages(response.data);
      } catch (err) {
         setError(axios.isAxiosError(err)
            ? `${err.message} - Is the backend running?`
            : 'Failed to fetch messages');
      } finally {
         setIsLoading(false);
      }
   }, []);

   useEffect(() => {
      fetchMessages();
   }, [fetchMessages]);

   return (
      <div className="min-h-screen bg-black text-white font-mono">
         <div className="max-w-3xl mx-auto px-4 py-8">
            {/* Header */}
            <header className="flex items-center justify-between mb-8">
               <Navbar />
               <NodeBadge level="eventually" />
            </header>

            {/* Refresh Button */}
            <div className="flex justify-end mb-4">
               <RefreshButton
                  onClick={fetchMessages}
                  isLoading={isLoading}
                  level="eventually"
               />
            </div>

            {/* Messages */}
            <main>
               <MessageList
                  messages={messages}
                  isLoading={isLoading}
                  error={error}
               />
            </main>
         </div>
      </div>
   );
}
