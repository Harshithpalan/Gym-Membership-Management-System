"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  Plus,
  Edit,
  Trash2,
  CreditCard,
  Calendar,
  DollarSign
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { toast } from "sonner"
import { firestoreDb } from "@/lib/firebase"

interface Plan {
  id: string
  name: string
  durationDays: number
  price: number
  createdAt: string
  updatedAt: string
}

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    durationDays: "",
    price: "",
  })

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      setLoading(true)
      const plansData = await firestoreDb.getPlans()
      setPlans(plansData as any as Plan[])
    } catch (error) {
      console.error("Error fetching plans:", error)
      toast.error("Critical: Network Failure")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const planData = {
        name: formData.name,
        durationDays: parseInt(formData.durationDays),
        price: parseFloat(formData.price),
      }

      if (editingPlan) {
        await firestoreDb.updatePlan(editingPlan.id, planData)
        toast.success("Protocol updated")
      } else {
        await firestoreDb.addPlan(planData)
        toast.success("New protocol established")
      }

      setIsAddDialogOpen(false)
      fetchPlans()
      setEditingPlan(null)
      setFormData({ name: "", durationDays: "", price: "" })
    } catch (error) {
      toast.error("Operation failed")
    }
  }

  const handleEdit = (plan: Plan) => {
    setEditingPlan(plan)
    setFormData({
      name: plan.name,
      durationDays: plan.durationDays.toString(),
      price: plan.price.toString(),
    })
    setIsAddDialogOpen(true)
  }

  const handleDelete = async (planId: string) => {
    if (confirm("Decommission this program? All linked memberships will be affected.")) {
      try {
        await firestoreDb.deletePlan(planId)
        setPlans(plans.filter(p => p.id !== planId))
        toast.success("Protocol decommissioned")
      } catch (error) {
        toast.error("Decommissioning failed")
      }
    }
  }

  if (loading) {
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
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl font-black uppercase tracking-tighter text-white italic">
              Training <span className="text-yellow-400">Protocols</span>
            </h2>
            <div className="flex items-center gap-2">
              <span className="h-1 w-8 bg-yellow-400 rounded-full" />
              <p className="text-gray-500 text-[10px] font-black tracking-[0.2em] uppercase">
                Active Programs: {plans.length}
              </p>
            </div>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingPlan(null)
                  setFormData({ name: "", durationDays: "", price: "" })
                }}
                className="bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter text-sm rounded-xl h-12 px-6 shadow-[0_0_20px_rgba(250,204,21,0.25)] hover:scale-105 transition-all"
              >
                <Plus className="h-5 w-5 mr-2" />
                Initialize Protocol
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-zinc-950 border-yellow-400/20 text-white rounded-3xl max-w-md shadow-2xl">
              <DialogHeader>
                <div className="p-3 bg-yellow-400 w-fit rounded-2xl mb-4">
                  <CreditCard className="h-6 w-6 text-black" />
                </div>
                <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
                  {editingPlan ? "Modify" : "Define"} <span className="text-yellow-400">Protocol</span>
                </DialogTitle>
                <DialogDescription className="text-gray-500 text-xs font-medium uppercase tracking-widest mt-1">
                  SET ACCESS LIMITS AND PRICING TIER
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Protocol Designation</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400 uppercase font-black tracking-widest"
                    placeholder="EX: ALPHA-STRENGTH"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Active Duration (Days)</Label>
                    <Input
                      id="durationDays"
                      type="number"
                      value={formData.durationDays}
                      onChange={(e) => setFormData({ ...formData, durationDays: e.target.value })}
                      className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400 font-bold"
                      placeholder="30"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Credit Requirement ($)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400 font-bold"
                      placeholder="99.00"
                      required
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-14 bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter text-lg rounded-xl mt-4 shadow-xl">
                  {editingPlan ? "Sync Protocol" : "Authorize Protocol"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <Card key={plan.id} className="relative bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md overflow-hidden rounded-[2rem] border group hover:border-yellow-400/40 transition-all duration-500 shadow-2xl">
              <div className="absolute -top-10 -right-10 h-32 w-32 bg-yellow-400/5 rounded-full blur-3xl group-hover:bg-yellow-400/10 transition-colors" />
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-400/10 rounded-xl border border-yellow-400/20 group-hover:scale-110 transition-transform">
                      <CreditCard className="h-5 w-5 text-yellow-400" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-black uppercase italic tracking-tighter text-white">{plan.name}</CardTitle>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Tier Level Access</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(plan)} className="h-9 w-9 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-xl border border-transparent hover:border-yellow-400/10 transition-all">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(plan.id)} className="h-9 w-9 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl border border-transparent hover:border-red-500/10 transition-all">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 pt-2">
                <div className="p-6 bg-black/40 rounded-3xl border border-white/5 group-hover:border-yellow-400/20 transition-colors text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-yellow-400/[0.02] scale-0 group-hover:scale-100 transition-transform duration-700 rounded-full blur-2xl" />
                  <div className="relative">
                    <div className="text-5xl font-black text-white italic tracking-tighter">
                      <span className="text-yellow-400 text-2xl mr-1">$</span>{plan.price}
                    </div>
                    <div className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] mt-2">
                      FULL ACCESS FOR {plan.durationDays} DAYS
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.02] border border-transparent hover:border-white/5 transition-all">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="text-xs font-bold text-gray-100 uppercase tracking-tight">Active Span</span>
                    </div>
                    <span className="text-sm font-black text-yellow-400">{plan.durationDays} D</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.02] border border-transparent hover:border-white/5 transition-all">
                    <div className="flex items-center gap-3">
                      <DollarSign className="h-4 w-4 text-gray-500" />
                      <span className="text-xs font-bold text-gray-100 uppercase tracking-tight">Daily Cost</span>
                    </div>
                    <span className="text-sm font-black text-yellow-400">{formatCurrency(plan.price / plan.durationDays)}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Modified: {new Date(plan.updatedAt || plan.createdAt).toLocaleDateString()}</span>
                  <div className="h-2 w-2 rounded-full bg-yellow-400 animate-pulse shadow-[0_0_8px_rgba(250,204,21,0.5)]" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {plans.length === 0 && (
          <Card className="bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md rounded-[2.5rem] border border-dashed border-white/10">
            <CardContent className="p-20 text-center">
              <div className="p-6 bg-yellow-400/10 w-fit rounded-full mx-auto mb-8">
                <CreditCard className="h-10 w-10 text-yellow-500" />
              </div>
              <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-2">Protocol Archive Empty</h3>
              <p className="text-gray-500 text-sm font-medium uppercase tracking-widest mb-8">
                No training protocols have been initialized in the system.
              </p>
              <Button
                onClick={() => setIsAddDialogOpen(true)}
                className="bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter h-12 px-8 rounded-xl shadow-xl hover:scale-105 transition-all"
              >
                <Plus className="h-4 w-4 mr-2" />
                Establish First Protocol
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
