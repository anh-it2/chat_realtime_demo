import { Message, SavedUser } from "@/constants/type";
import { getSocket } from "@/server";
import { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";

interface ChatWindowProps {
  currentUser: SavedUser | null;
  self: { name: string };
  socket: Socket
}

export default function ChatWindow({currentUser, self, socket}: ChatWindowProps) {

    const [inputValue, setInputValue] = useState<string>('')
    const messagesEndRef = useRef<HTMLDivElement>(null)

    console.log(currentUser?.id)

    const [message, setMessage] = useState<Message[]>(() =>  {
         if(!currentUser || !self){
            return
        }
        const key = `chat_message_between_${self.name}_and_${currentUser.id}`
        const save = localStorage.getItem(key)
        const seen = new Set<string>()

        const currentMessage = save
        ? JSON.parse(save)
            .map((message: Message) => ({
                ...message,
                timestamp: new Date(message.timestamp),
            }))
            .filter((msg: Message) => {
                if (seen.has(msg.id)) return false
                seen.add(msg.id)
                return true
            })
        : []
        return currentMessage
    })

    useEffect(() => {
        const socket = getSocket()

        if(!currentUser || !self){
            return
        }

        const updateMessage = ({text, senderId, timestamp, messageId}: {text: string, senderId: string, timestamp: string, messageId: string}) => {
            if(senderId !== currentUser?.id){
                return
            }
            const newMessage = {
                id: messageId,
                text: text,
                senderId: senderId,
                timestamp: new Date(timestamp)
            }
            setMessage((prev) => prev.find((item) => item.id === messageId) ? prev : [...prev, newMessage])
        }

        socket.on('private message', updateMessage)

        return () => {
            socket.off('private message', updateMessage)
        }
    },[currentUser, self])

    useEffect(() => {
        if(!currentUser || !self){
            return
        }
        const key = `chat_message_between_${self.name}_and_${currentUser.id}`
        localStorage.setItem(key, JSON.stringify(message))
    },[message, currentUser, self])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({behavior: 'smooth'})
    },[message])

    if (!currentUser) {
    return (
      <div className="flex-1 flex items-center justify-center bg-zinc-50/50 text-zinc-400">
        <p>Select a conversation to start chatting</p>
      </div>
    );
  }
  const sendMessage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if(!inputValue.trim()) return

    if(!currentUser || !self) return

    const messageData = {
        text: inputValue,
        senderId: self.name,
        recipientId: currentUser.id,
        timestamp: new Date().toISOString(),
        messageId: Math.random().toString()
    }
    console.log(messageData)

    setMessage(prev => [...prev, {
        id: Math.random().toString(),
        text: messageData.text,
        senderId: self.name,
        timestamp: new Date(),
        recipientId: currentUser.id,
    }])

    socket.emit('private message', messageData)

    setInputValue('')
  }

    return (
         <div className="flex-1 flex flex-col h-full bg-white">
      {/* Header */}
      <div className="h-16 border-b border-zinc-200 flex items-center px-6 justify-between bg-white shrink-0">
         <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium">
               {currentUser.userName.charAt(0)}
             </div>
             <div>
                <h3 className="font-bold text-zinc-900">{currentUser.userName}</h3>
                <p className="text-xs text-zinc-500">{currentUser.status}</p>
             </div>
         </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-zinc-50/30">
        {message.map((msg) => {
          const isMe = msg.senderId === 'me' || msg.senderId === self.name ;
          return (
            <div
              key={msg.id}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] px-4 py-2 rounded-2xl shadow-sm text-sm ${
                  isMe
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-white border border-zinc-200 text-zinc-800 rounded-bl-none'
                }`}
              >
                <p>{msg.text}</p>
                <span className={`text-[10px] mt-1 block opacity-70 ${isMe ? 'text-blue-100' : 'text-zinc-400'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-zinc-100 shrink-0">
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            Send
          </button>
        </form>
      </div>
    </div>
    )
}