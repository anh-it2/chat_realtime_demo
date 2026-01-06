'use client'
import Login from "@/components/login";
import { User } from "@/constants/type";
import { useState } from "react";

export default function Home() {

  const [currentUser, setCurrentUser] = useState<User | null>(null)

  const handleLogin = (user: User) => {
    setCurrentUser(user)
    localStorage.setItem('currentUser', JSON.stringify(user))
  }

  return (
    <Login onLogin={handleLogin}/>
  );
}
