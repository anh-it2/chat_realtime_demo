import { SavedUser, User } from "@/constants/type"
import { getSocket } from "@/server"
import { useEffect, useState } from "react"
import ChatWindow from "./ChatWindow"
import { Sidebar } from "./Sidebar"

type ChatLayoutProps = {
    currentUser: User
    onLogout: () => void;
}
//đóng vai trò là ông nhận message từ các room khác nhau và lưu vào localStorage
//vào từng room thì sẽ lấy message tương ứng ở local và hiển thị lên

export default function ChatLayout({currentUser, onLogout}: ChatLayoutProps) {

    const socket = getSocket();

    const [selectedUser, setSelectedUser] = useState<SavedUser | null>(null)

    const [users, setUsers] = useState<SavedUser[]>(() => {
        const user = localStorage.getItem('user')
        if(user) {
            const arrayUser = Array.isArray(JSON.parse(user)) ? JSON.parse(user) : [JSON.parse(user)]
            return arrayUser.map((user: SavedUser) => ({
                id: user.id,
                userName: user.userName,
                status: 'offline'
            }))
        }
        return []
    })

    useEffect(() => {
        socket.emit('join:group', currentUser.name)

        const updateUser = (onlineUsers: SavedUser[]) => { 
            setUsers((prev) => {
                const map = new Map(prev.map(u => [u.userName, u]))

                onlineUsers.forEach(u => {
                    map.set(u.userName, { ...u, status: 'online' })
                })

                return Array.from(map.values())
            })
        }

        socket.on('list_online_user', updateUser)

        const updateMessage = ({text, senderId, timestamp, messageId}: {text: string, senderId: string, timestamp: string, messageId: string}) => {
         if(senderId === currentUser.name){
            return
         }   

         //trick lỏ để lấy state mới nhất của users, không thay đổi users
         setUsers(prevUsers => {
    const sender = prevUsers.find(u => u.id === senderId)
    if (!sender) return prevUsers

    const key = `chat_message_between_${currentUser.name}_and_${sender.id}`
    const save = localStorage.getItem(key)
    const currentMessage = save ? JSON.parse(save) : []

    currentMessage.push({
      id: messageId,
      text,
      senderId,
      timestamp
    })

    localStorage.setItem(key, JSON.stringify(currentMessage))
    return prevUsers
  })
         
        }

        socket.on('private message', updateMessage)

        return () => {
            socket.off('list_online_user', updateUser)
            socket.off('private message', updateMessage)
        }
    },[currentUser])

    useEffect(() => {
        localStorage.setItem('user', JSON.stringify(users))
    },[JSON.stringify(users)])

    const handleSelectUser = (user: SavedUser) => {
        setSelectedUser(user)
    }

    return (
       <div className="flex h-screen w-full bg-zinc-100 overflow-hidden font-sans">
         <div className="flex-shrink-0 z-10 shadow-xl">
            <Sidebar 
            onSelectUser={handleSelectUser} 
            selectedUser={selectedUser} 
            users={users.filter(u => u.userName !== currentUser.name)} // Pass real users
            onLogout={onLogout}
            currentUser={currentUser.name}
            />
      </div>
      <div className="flex-1 min-w-0 shadow-lg m-4 rounded-2xl overflow-hidden border border-zinc-200">
        <ChatWindow 
          key={selectedUser ? selectedUser.id : "empty"}
          currentUser={selectedUser} 
          self={currentUser}
          socket={socket}
        />
      </div>
    </div>
    )
}