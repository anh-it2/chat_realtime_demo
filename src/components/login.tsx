import { useRouter } from "next/navigation"
import { useState } from "react"

export default function Login({onLogin}: {onLogin: (user: {name: string}) => void}) {

    const [username, setUsername] = useState<string>('')
    const router = useRouter()

    const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        onLogin({name: username})
        router.push('/chat')
    }

    return (
        <div className="flex h-screen w-full items-center justify-center bg-zinc-50">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-zinc-100">
        <h1 className="text-2xl font-bold text-center text-zinc-900 mb-2">Welcome to Chat</h1>
        <p className="text-center text-zinc-500 mb-8">Enter your name to join the conversation</p>
        
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-zinc-700 mb-1">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. Alice"
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={!username.trim()}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Join Chat
          </button>
        </form>
      </div>
    </div>
    )
}