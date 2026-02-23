"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardLayout } from "@/components/dashboard-layout"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { Users, UserCheck, UserX, DollarSign, TrendingUp, Calendar, Dumbbell } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { firestoreDb } from "@/lib/firebase"
import { toast } from "sonner"

interface DashboardStats {
  totalMembers: number
  activeMembers: number
  monthlyRevenue: number
  activePlans: number
  revenueData: Array<{
    month: string
    revenue: number
  }>
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [members, payments, plans] = await Promise.all([
        firestoreDb.getMembers(),
        firestoreDb.getPayments(),
        firestoreDb.getPlans()
      ])

      const totalMembers = members.length
      const activeMembers = members.filter((m: any) => m.status === 'ACTIVE').length

      const monthlyRevenue = payments
        .filter((p: any) => {
          const paidDate = new Date(p.paidAt)
          const now = new Date()
          return p.status === 'PAID' &&
            paidDate.getMonth() === now.getMonth() &&
            paidDate.getFullYear() === now.getFullYear()
        })
        .reduce((sum: number, p: any) => sum + p.amount, 0)

      const activePlans = plans.length

      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      const now = new Date()
      const last6Months = []

      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthLabel = months[d.getMonth()]
        const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

        const rev = payments
          .filter((p: any) => p.status === 'PAID' && p.monthKey === monthKey)
          .reduce((sum: number, p: any) => sum + p.amount, 0)

        last6Months.push({ month: monthLabel, revenue: rev })
      }

      setStats({
        totalMembers,
        activeMembers,
        monthlyRevenue,
        activePlans,
        revenueData: last6Months
      })
    } catch (error) {
      console.error("Error fetching dashboard stats:", error)
      toast.error("Failed to load dashboard statistics")
    } finally {
      setLoading(false)
    }
  }

  if (loading || !stats) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-black uppercase tracking-tighter text-white italic">
            Command <span className="text-yellow-400">Center</span>
          </h2>
          <p className="text-gray-500 text-sm font-medium tracking-wide">
            REAL-TIME PERFORMANCE OVERVIEW
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-zinc-900/50 border-yellow-400/10 backdrop-blur-xl relative overflow-hidden group hover:border-yellow-400/30 transition-all duration-300">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <Users className="h-12 w-12 text-yellow-400" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                Total Personnel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-white">{stats.totalMembers}</div>
              <p className="text-[10px] text-yellow-400/60 mt-1 uppercase font-bold">Registered Members</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-yellow-400/10 backdrop-blur-xl relative overflow-hidden group hover:border-yellow-400/30 transition-all duration-300">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <UserCheck className="h-12 w-12 text-green-400" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                Active Duty
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-white">{stats.activeMembers}</div>
              <div className="w-full bg-gray-800 h-1 mt-3 rounded-full overflow-hidden">
                <div
                  className="bg-yellow-400 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${(stats.activeMembers / stats.totalMembers) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-yellow-400 border-none relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 shadow-[0_10px_30px_rgba(250,204,21,0.15)]">
            <div className="absolute top-0 right-0 p-3 opacity-20">
              <DollarSign className="h-12 w-12 text-black" strokeWidth={3} />
            </div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[11px] font-black text-black/60 uppercase tracking-widest">
                Monthly Gains
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-black">{formatCurrency(stats.monthlyRevenue)}</div>
              <p className="text-[10px] text-black/60 mt-1 uppercase font-bold">Current Month Revenue</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-yellow-400/10 backdrop-blur-xl relative overflow-hidden group hover:border-yellow-400/30 transition-all duration-300">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <TrendingUp className="h-12 w-12 text-yellow-400" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                Force Strength
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-white">{stats.activePlans}</div>
              <p className="text-[10px] text-yellow-400/60 mt-1 uppercase font-bold">Active Programs</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4 bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-lg font-black uppercase italic tracking-wider text-white">
                Revenue <span className="text-yellow-400">Trajectory</span>
              </CardTitle>
              <CardDescription className="text-xs text-gray-500 font-medium">FINANCIAL GROWTH OVER 6 MONTHS</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={stats.revenueData}>
                  <XAxis
                    dataKey="month"
                    stroke="#4b5563"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    fontWeight="bold"
                  />
                  <YAxis
                    stroke="#4b5563"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                    fontWeight="bold"
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#facc15', borderRadius: '12px', border: '1px solid rgba(250,204,21,0.2)' }}
                    itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                    cursor={{ fill: 'rgba(250,204,21,0.05)' }}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="currentColor"
                    radius={[6, 6, 0, 0]}
                    className="fill-yellow-400"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="col-span-3 bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-lg font-black uppercase italic tracking-wider text-white">
                Gym <span className="text-yellow-400">Intel</span>
              </CardTitle>
              <CardDescription className="text-xs text-gray-500 font-medium italic underline underline-offset-4 decoration-yellow-400/40">
                SYSTEM STATUS REPORT
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 group hover:border-yellow-400/20 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-400/10 rounded-xl">
                      <UserCheck className="h-5 w-5 text-yellow-400" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-100">Top Tier Members</span>
                  </div>
                  <span className="text-lg font-black text-yellow-400">{stats.activeMembers}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 group hover:border-yellow-400/20 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-400/10 rounded-xl">
                      <UserX className="h-5 w-5 text-red-400" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-100">Inactive Records</span>
                  </div>
                  <span className="text-lg font-black text-red-400">{stats.totalMembers - stats.activeMembers}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 group hover:border-yellow-400/20 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-400/10 rounded-xl">
                      <Calendar className="h-5 w-5 text-blue-400" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-100">Active Programs</span>
                  </div>
                  <span className="text-lg font-black text-blue-400">{stats.activePlans}</span>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <div className="p-4 bg-yellow-400/5 rounded-2xl border border-yellow-400/10">
                    <p className="text-[10px] text-yellow-400 font-black uppercase tracking-widest flex items-center gap-2">
                      <Dumbbell className="h-3 w-3" /> System Synchronized
                    </p>
                    <p className="text-[9px] text-gray-500 mt-1 font-medium leading-relaxed uppercase">
                      Core firestore link established. All performance metrics are valid and encrypted.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
