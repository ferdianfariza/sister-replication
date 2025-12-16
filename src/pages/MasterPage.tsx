import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { MessageForm } from '../components/MessageForm';
import { Navbar } from '../components/Navbar';
import { MessageList } from '../components/MessageList';
import { RefreshButton } from '../components/RefreshButton';
import { API_CONFIG } from '../config/api';
import type { Message } from '../types/message';

export function MasterPage() {
   const [messages, setMessages] = useState<Message[]>([]);
   const [isLoading, setIsLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   const fetchMessages = useCallback(async () => {
      setIsLoading(true);
      setError(null);

      try {
         const response = await axios.get<Message[]>(API_CONFIG.MASTER.MESSAGES_ENDPOINT);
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
               <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-sm">Mode:</span>
                  <span className="text-purple-500 font-bold text-sm">MASTER NODE</span>
               </div>
            </header>

            {/* Info Box */}
            <div className="border border-purple-500/30 bg-purple-500/5 p-4 mb-6 text-center">
               <p className="text-gray-400 text-sm">
                  Messages sent here go to <span className="text-purple-400 font-bold">Master</span> and replicate to all nodes.
               </p>
            </div>

            {/* Refresh Button */}
            <div className="flex justify-end mb-4">
               <RefreshButton
                  onClick={fetchMessages}
                  isLoading={isLoading}
                  level="master"
               />
            </div>

            {/* Messages */}
            <main className="pb-32">
               <MessageList
                  messages={messages}
                  isLoading={isLoading}
                  error={error}
               />
            </main>
         </div>

         {/* Message Form - Fixed at bottom */}
         <MessageForm onMessageSent={fetchMessages} />
      </div>
   );
}

