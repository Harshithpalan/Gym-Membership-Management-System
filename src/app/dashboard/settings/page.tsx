"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Download,
  Database,
  Shield,
  Moon,
  Sun,
  Users,
  CreditCard,
  Dumbbell,
  CheckCircle,
  Zap
} from "lucide-react"
import { useTheme } from "next-themes"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()

  const handleExport = (type: string) => {
    toast.success(`${type} Intel Successfully Exported`)
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-black uppercase tracking-tighter text-white italic">
            System <span className="text-yellow-400">Calibration</span>
          </h2>
          <div className="flex items-center gap-2">
            <span className="h-1 w-8 bg-yellow-400 rounded-full" />
            <p className="text-gray-500 text-[10px] font-black tracking-[0.2em] uppercase">
              Operational Parameters & Intelligence Control
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md rounded-[2.5rem] border shadow-2xl overflow-hidden">
            <CardHeader className="p-8 pb-4 bg-black/40 border-b border-yellow-400/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-400/10 rounded-xl">
                  <Sun className="h-5 w-5 text-yellow-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-black uppercase italic tracking-tighter text-white">Visual Interface</CardTitle>
                  <CardDescription className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Calibrate Display Modes</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="flex items-center justify-between p-6 bg-white/[0.03] border border-white/5 rounded-3xl">
                <div>
                  <Label className="text-sm font-black text-white uppercase tracking-tight">Interface Theme</Label>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Light / Dark Node Protocol</p>
                </div>
                <div className="flex gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/5">
                  <Button
                    variant="ghost"
                    onClick={() => setTheme("light")}
                    className={cn(
                      "h-10 px-4 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all",
                      theme === "light" ? "bg-yellow-400 text-black shadow-lg" : "text-gray-500 hover:text-white"
                    )}
                  >
                    <Sun className="h-3 w-3 mr-2" />
                    Light
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setTheme("dark")}
                    className={cn(
                      "h-10 px-4 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all",
                      theme === "dark" ? "bg-yellow-400 text-black shadow-lg" : "text-gray-500 hover:text-white"
                    )}
                  >
                    <Moon className="h-3 w-3 mr-2" />
                    Dark
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md rounded-[2.5rem] border shadow-2xl overflow-hidden">
            <CardHeader className="p-8 pb-4 bg-black/40 border-b border-yellow-400/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-400/10 rounded-xl">
                  <Download className="h-5 w-5 text-yellow-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-black uppercase italic tracking-tighter text-white">Intel Export</CardTitle>
                  <CardDescription className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Extract Operational Data</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-1 gap-4">
                <Button
                  onClick={() => handleExport("Personnel")}
                  className="h-16 bg-white/[0.03] border border-white/5 hover:border-yellow-400/40 hover:bg-yellow-400/10 text-white rounded-3xl justify-between px-6 group transition-all"
                >
                  <div className="flex items-center gap-4">
                    <Users className="h-5 w-5 text-gray-500 group-hover:text-yellow-400" />
                    <div className="text-left">
                      <p className="text-sm font-black uppercase tracking-tight">Personnel Registry</p>
                      <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Full Member Database</p>
                    </div>
                  </div>
                  <Zap className="h-4 w-4 text-gray-700 group-hover:text-yellow-400" />
                </Button>

                <Button
                  onClick={() => handleExport("Financial")}
                  className="h-16 bg-white/[0.03] border border-white/5 hover:border-yellow-400/40 hover:bg-yellow-400/10 text-white rounded-3xl justify-between px-6 group transition-all"
                >
                  <div className="flex items-center gap-4">
                    <CreditCard className="h-5 w-5 text-gray-500 group-hover:text-yellow-400" />
                    <div className="text-left">
                      <p className="text-sm font-black uppercase tracking-tight">Financial Ledger</p>
                      <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Transaction History</p>
                    </div>
                  </div>
                  <Zap className="h-4 w-4 text-gray-700 group-hover:text-yellow-400" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md rounded-[2.5rem] border shadow-2xl overflow-hidden">
          <CardHeader className="p-8 pb-4 bg-black/40 border-b border-yellow-400/10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-400/10 rounded-xl">
                <Shield className="h-5 w-5 text-yellow-400" />
              </div>
              <div>
                <CardTitle className="text-lg font-black uppercase italic tracking-tighter text-white">Operational Status</CardTitle>
                <CardDescription className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Core System Infrastructure</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[2rem] flex flex-col gap-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-500">
                  <span>Database Hub</span>
                  <CheckCircle className="h-3 w-3 text-green-500" />
                </div>
                <div className="flex items-center gap-3">
                  <Database className="h-8 w-8 text-yellow-400/20" />
                  <div>
                    <p className="text-xl font-black text-white uppercase italic">Active</p>
                    <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest">Firebase Realtime</p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[2rem] flex flex-col gap-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-500">
                  <span>Universal v2.0</span>
                  <Badge variant="outline" className="text-[8px] bg-yellow-400/10 text-yellow-400 border-yellow-400/20">Stable</Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Dumbbell className="h-8 w-8 text-yellow-400/20" />
                  <div>
                    <p className="text-xl font-black text-white uppercase italic">Optimized</p>
                    <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest">Production Build</p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[2rem] flex flex-col gap-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-500">
                  <span>Deployment</span>
                  <CheckCircle className="h-3 w-3 text-green-500" />
                </div>
                <div className="flex items-center gap-3">
                  <Zap className="h-8 w-8 text-yellow-400/20" />
                  <div>
                    <p className="text-xl font-black text-white uppercase italic">Operational</p>
                    <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest">All Nodes Synced</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-center pt-8 border-t border-yellow-400/10">
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-gray-600">
            <span>Powered By</span>
            <Dumbbell className="h-4 w-4 text-yellow-400" />
            <span>Universal Gym Dashboard</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
