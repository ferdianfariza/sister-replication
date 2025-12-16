import { useState } from 'react';
import axios from 'axios';
import { API_CONFIG } from '../config/api';

interface MessageFormProps {
   onMessageSent?: () => void;
}

export function MessageForm({ onMessageSent }: MessageFormProps) {
   const [message, setMessage] = useState('');
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!message.trim()) return;

      setIsSubmitting(true);
      setError(null);

      try {
         await axios.post(API_CONFIG.MASTER.SEND_ENDPOINT, {
            content: message.trim(),
            author: 'anonymous',
            timestamp: new Date().toLocaleTimeString('id-ID', {
               hour: '2-digit',
               minute: '2-digit',
               timeZone: 'Asia/Jakarta'
            }) + ' WIB',
            date: new Date().toLocaleDateString('en-US', {
               day: 'numeric',
               month: 'long',
               year: 'numeric',
            }),
         });
         setMessage('');
         onMessageSent?.();
      } catch (err) {
         setError(axios.isAxiosError(err)
            ? err.message
            : 'Failed to send message');
      } finally {
         setIsSubmitting(false);
      }
   };

   return (
      <div className="fixed bottom-0 left-0 right-0 bg-black p-4 pb-10">
         <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            {error && (
               <div className="mb-2 text-red-400 text-sm">{error}</div>
            )}
            <div className="flex items-center border border-gray-700">
               <input
                  type="text"
                  placeholder="Send message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={isSubmitting}
                  className="flex-1 bg-transparent text-white placeholder-gray-500 p-4 outline-none"
               />
               <button
                  type="submit"
                  disabled={isSubmitting || !message.trim()}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-4 transition-colors disabled:opacity-50 disabled:cursor-not-allowed tracking-widest text-sm"
               >
                  {isSubmitting ? '...' : 'SEND'}
               </button>
            </div>
         </form>
      </div>
   );
}
