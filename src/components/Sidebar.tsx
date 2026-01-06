"use client";

import { SavedUser } from "@/constants/type";

interface SidebarProps {
  onSelectUser: (user: SavedUser) => void;
  selectedUser: SavedUser | null;
  users: SavedUser[];
  onLogout: () => void;
  currentUser: string
}

export function Sidebar({ onSelectUser, selectedUser, users, onLogout, currentUser }: SidebarProps) {
  return (
    <div className="w-80 bg-zinc-50 border-r border-zinc-200 h-full flex flex-col">
      <div className="p-6 border-b border-zinc-200 flex justify-between items-center">
        <h2 className="text-xl font-bold text-zinc-800">{currentUser}</h2>
        <button 
          onClick={onLogout}
          className="text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
        >
          Logout
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {users.map((user) => (
          <button
            key={user.id}
            onClick={() => onSelectUser(user)}
            className={`w-full p-4 flex items-center gap-3 hover:bg-zinc-100 transition-colors cursor-pointer ${
              selectedUser?.id === user.id ? 'bg-zinc-100' : ''
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium text-sm">
              {user.userName.charAt(0)}
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-zinc-900">{user.userName}</h3>
              <p className="text-xs text-zinc-500">{user.status}</p>
            </div>
            {user.status === 'online' ? (
              <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
            ): (
              <div className="w-2.5 h-2.5 rounded-full bg-gray-500"></div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
