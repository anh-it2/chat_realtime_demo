'use client'
import ChatLayout from "@/components/ChatLayout"
import { User } from "@/constants/type"
import { useEffect, useState } from "react"

export default function ChatPage() {

    const [currentUser, setCurrentUser] = useState<User | null>(null)

    useEffect(() => {
        const user = localStorage.getItem('currentUser')
        if(user) {
            setCurrentUser(JSON.parse(user))
        }
    },[])

    console.log('currentUser', currentUser)

    if(!currentUser) return <div>Loading...</div>
    return (
        <ChatLayout currentUser={currentUser}  onLogout={() => {
      localStorage.removeItem("currentUser");
      setCurrentUser(null);
    }}/>
    )
}