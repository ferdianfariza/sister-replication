import type { Message } from '../types/message';

interface MessageCardProps {
   message: Message;
}

export function MessageCard({ message }: MessageCardProps) {
   return (
      <div className="border border-gray-700 p-4 transition-colors hover:border-gray-500">
         <p className="text-white font-bold mb-2">{message.content}</p>
         <p className="text-gray-500 text-sm">
            {message.author} - {message.timestamp} - {message.date}
         </p>
      </div>
   );
}
