"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { Dumbbell, Lock, Mail, ArrowRight, UserPlus } from "lucide-react"
import { setSession, getSession } from "@/lib/minimal-auth"
import { auth } from "@/lib/firebase"
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from "firebase/auth"

export default function SimpleLoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const [isFocused, setIsFocused] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const session = getSession()
    if (session) {
      router.push("/dashboard")
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      let userCredential;
      if (isSignUp) {
        userCredential = await createUserWithEmailAndPassword(auth, email, password)
        toast.success("Universal Program Successful! Entry Granted.")
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email, password)
        toast.success("Welcome back to Universal Gym!")
      }

      const user = userCredential.user;
      setSession({
        id: user.uid,
        name: user.email?.split('@')[0].toUpperCase() || "RECRUIT",
        email: user.email || "",
        role: "ADMIN"
      })

      router.push("/dashboard")
    } catch (error: any) {
      console.error(error)
      if (error.code === 'auth/email-already-in-use') {
        toast.error("Email already in registry.")
      } else if (error.code === 'auth/invalid-credential') {
        toast.error("Invalid credentials. Verify protocols!")
      } else if (error.code === 'auth/weak-password') {
        toast.error("Security Key too weak. Need more power!")
      } else if (error.code === 'auth/user-not-found') {
        toast.error("Personnel not found in registry.")
      } else if (error.code === 'auth/wrong-password') {
        toast.error("Security Key mismatch. Access denied!")
      } else {
        toast.error("Registry access denied. System error.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden font-sans">
      {/* Login Card */}
      <div className="relative z-20 w-full max-w-md px-6 cursor-default">
        <div className="relative bg-zinc-950/40 backdrop-blur-xl border border-yellow-400/20 rounded-[3rem] p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden group">
          {/* Subtle Glow Effect */}
          <div className="absolute -top-[20%] -right-[20%] w-[50%] h-[50%] bg-yellow-400/5 rounded-full blur-[80px]" />

          {/* Subtle top gloss */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent opacity-60" />

          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center p-5 bg-yellow-400 rounded-3xl mb-6 shadow-[0_0_40px_rgba(250,204,21,0.25)] hover:shadow-[0_0_60px_rgba(250,204,21,0.4)] transition-shadow duration-500">
              <Dumbbell className="h-10 w-10 text-black" strokeWidth={2.5} />
            </div>
            <h1 className="text-5xl font-black tracking-tighter text-white uppercase italic leading-none">
              Universal <span className="text-yellow-400">Gym</span>
            </h1>
            <p className="text-gray-400 text-[11px] mt-4 font-bold tracking-[0.3em] uppercase leading-relaxed opacity-80">
              {isSignUp ? 'Join the Solar Training Program' : 'Your Celestial Journey Continues'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2 group">
              <label htmlFor="email" className="text-[10px] font-black text-gray-500 uppercase ml-1 tracking-widest">
                Email Address
              </label>
              <div className={`relative flex items-center transition-all duration-300 ${isFocused === 'email' ? 'ring-2 ring-yellow-400/30' : ''}`}>
                <Mail className={`absolute left-4 h-5 w-5 transition-colors ${isFocused === 'email' ? 'text-yellow-400' : 'text-gray-600'}`} />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onFocus={() => setIsFocused('email')}
                  onBlur={() => setIsFocused(null)}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="pl-12 bg-white/[0.02] border-white/5 text-white placeholder:text-gray-700 h-16 rounded-[1.5rem] focus-visible:ring-0 focus-visible:border-yellow-400/30 transition-all text-base font-medium"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 group">
              <label htmlFor="password" className="text-[10px] font-black text-gray-500 uppercase ml-1 tracking-widest">
                Password
              </label>
              <div className={`relative flex items-center transition-all duration-300 ${isFocused === 'password' ? 'ring-2 ring-yellow-400/30' : ''}`}>
                <Lock className={`absolute left-4 h-5 w-5 transition-colors ${isFocused === 'password' ? 'text-yellow-400' : 'text-gray-600'}`} />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onFocus={() => setIsFocused('password')}
                  onBlur={() => setIsFocused(null)}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="•••••••••"
                  className="pl-12 bg-white/[0.02] border-white/5 text-white placeholder:text-gray-700 h-16 rounded-[1.5rem] focus-visible:ring-0 focus-visible:border-yellow-400/30 transition-all text-base font-medium"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-16 bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter text-xl rounded-[1.5rem] transition-all duration-300 shadow-[0_10px_30px_rgba(250,204,21,0.2)] hover:shadow-[0_15px_40px_rgba(250,204,21,0.3)] hover:-translate-y-1 active:translate-y-0.5 group mt-4 overflow-hidden relative"
              disabled={isLoading}
            >
              <div className="relative z-10 flex items-center justify-center gap-3">
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </div>
            </Button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp)
                toast.info(`Switched to ${!isSignUp ? 'Signup' : 'Login'} Mode`)
              }}
              className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em] hover:text-yellow-400 transition-colors"
            >
              {isSignUp ? 'ALREADY HAVE AN ACCOUNT? LOGIN' : 'NEW HERE? CREATE ACCOUNT'}
            </button>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-center gap-6 text-gray-700 text-[10px] font-bold uppercase tracking-[0.5em] opacity-40">
          <span className="h-[1px] w-12 bg-yellow-400/10" />
          Universal Gym Celestial v4.0
          <span className="h-[1px] w-12 bg-yellow-400/10" />
        </div>
      </div>
    </div>
  )
}
