"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { getSession, clearSession, User as AuthUser } from "@/lib/minimal-auth"
import { Button } from "@/components/ui/button"
import {
  BarChart3,
  Users,
  CreditCard,
  Calendar,
  Settings,
  LogOut,
  Menu,
  Dumbbell,
  UserCheck,
  FileText
} from "lucide-react"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { name: "Members", href: "/dashboard/members", icon: Users },
  { name: "Plans", href: "/dashboard/plans", icon: CreditCard },
  { name: "Payments", href: "/dashboard/payments", icon: FileText },
  { name: "Attendance", href: "/dashboard/attendance", icon: UserCheck },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
]

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const [session, setSession] = useState<AuthUser | null>(null)

  useEffect(() => {
    setSession(getSession())
  }, [])

  const handleSignOut = () => {
    clearSession()
    router.push("/login-simple")
  }

  return (
    <div className="min-h-screen text-white selection:bg-yellow-400 selection:text-black">
      {/* Mobile sidebar */}
      <div className={cn(
        "fixed inset-0 z-50 lg:hidden",
        sidebarOpen ? "block" : "hidden"
      )}>
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-zinc-950/80 border-r border-yellow-400/10 backdrop-blur-lg">
          <div className="flex h-16 items-center justify-between px-6 border-b border-yellow-400/10">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-yellow-400 rounded-lg shadow-[0_0_15px_rgba(250,204,21,0.3)]">
                <Dumbbell className="h-6 w-6 text-black" />
              </div>
              <span className="text-xl font-black tracking-tighter uppercase italic">
                Universal <span className="text-yellow-400">Gym</span>
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-yellow-400"
              onClick={() => setSidebarOpen(false)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200 group uppercase tracking-wider",
                    isActive
                      ? "bg-yellow-400 text-black shadow-[0_0_20px_rgba(250,204,21,0.25)]"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon className={cn(
                    "h-5 w-5 transition-colors",
                    isActive ? "text-black" : "text-gray-500 group-hover:text-yellow-400"
                  )} />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-zinc-950/40 border-r border-yellow-400/10 backdrop-blur-lg">
          <div className="flex h-16 items-center gap-2 px-6 border-b border-yellow-400/10">
            <div className="p-1.5 bg-yellow-400 rounded-lg shadow-[0_0_15px_rgba(250,204,21,0.3)]">
              <Dumbbell className="h-6 w-6 text-black" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase italic text-white">
              Universal <span className="text-yellow-400">Gym</span>
            </span>
          </div>
          <nav className="flex-1 space-y-2 px-4 py-6">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200 group uppercase tracking-wider",
                    isActive
                      ? "bg-yellow-400 text-black shadow-[0_0_20px_rgba(250,204,21,0.25)]"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon className={cn(
                    "h-5 w-5 transition-colors",
                    isActive ? "text-black" : "text-gray-500 group-hover:text-yellow-400"
                  )} />
                  {item.name}
                </Link>
              )
            })}
          </nav>
          <div className="border-t border-yellow-400/10 p-6 bg-black/20 backdrop-blur-md">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-10 w-10 rounded-full bg-yellow-400 flex items-center justify-center border-2 border-yellow-400/20 shadow-lg shadow-yellow-400/20">
                <span className="text-base font-black text-black">
                  {session?.name?.[0]?.toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate uppercase tracking-tight">
                  {session?.name}
                </p>
                <p className="text-[10px] text-gray-500 truncate font-mono uppercase tracking-widest">
                  {session?.role || "MEMBERSHIP"}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="w-full bg-transparent border-yellow-400/30 text-yellow-400 hover:bg-yellow-400 hover:text-black hover:border-yellow-400 font-bold uppercase text-xs tracking-widest rounded-xl transition-all h-10 group"
            >
              <LogOut className="h-4 w-4 mr-2 transition-transform group-hover:-translate-x-1" />
              Abandon Session
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top header */}
        <div className="sticky top-0 z-40 flex h-16 items-center gap-x-4 border-b border-yellow-400/10 bg-zinc-950/40 backdrop-blur-lg px-4 lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-gray-400 hover:text-yellow-400"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="flex flex-1 items-center">
              <h1 className="text-lg font-black uppercase italic tracking-tighter text-white">
                <span className="text-yellow-400">#</span> {navigation.find(item => item.href === pathname)?.name || "Dashboard"}
              </h1>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-8 min-h-[calc(100vh-64px)]">
          <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
