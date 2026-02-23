"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Mail,
  Phone,
  Calendar,
  Filter,
  Download,
  Dumbbell,
  UserCheck,
  UserX,
  CreditCard
} from "lucide-react"
import { formatDate, getDaysUntilExpiry, getMembershipStatus } from "@/lib/utils"
import { firestoreDb } from "@/lib/firebase"
import { toast } from "sonner"
import Papa from "papaparse"
import { cn } from "@/lib/utils"

interface Member {
  id: string
  name: string
  email?: string
  phone?: string
  plan?: {
    id: string
    name: string
    price: number
    durationDays: number
  }
  joinDate: string
  expiryDate: string
  status: 'ACTIVE' | 'EXPIRED' | 'EXPIRING_SOON'
}

interface Plan {
  id: string
  name: string
  durationDays: number
  price: number
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<Member | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    planId: "",
    joinDate: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [membersData, plansData] = await Promise.all([
        firestoreDb.getMembers() || [],
        firestoreDb.getPlans() || []
      ])

      const formattedMembers = (membersData as any[]).map((member: any) => {
        const joinDate = member.joinDate?.toDate ? member.joinDate.toDate() : member.joinDate;
        const expiryDate = member.expiryDate?.toDate ? member.expiryDate.toDate() : member.expiryDate;

        return {
          ...member,
          joinDate: joinDate instanceof Date ? joinDate.toISOString().split('T')[0] : (typeof joinDate === 'string' ? joinDate : ""),
          expiryDate: expiryDate instanceof Date ? expiryDate.toISOString().split('T')[0] : (typeof expiryDate === 'string' ? expiryDate : ""),
          status: getMembershipStatus(expiryDate)
        }
      }) as Member[]

      setMembers(formattedMembers)
      setPlans(plansData as any as Plan[])
    } catch (error) {
      console.error("Error fetching data:", error)
      toast.error("Failed to load records")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const selectedPlan = plans.find(p => p.id === formData.planId)
      if (!selectedPlan) {
        toast.error("Please select a plan")
        return
      }

      const joinDate = new Date(formData.joinDate)
      const expiryDate = new Date(joinDate)
      expiryDate.setDate(expiryDate.getDate() + selectedPlan.durationDays)

      const memberData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        plan: {
          id: selectedPlan.id,
          name: selectedPlan.name,
          price: selectedPlan.price,
          durationDays: selectedPlan.durationDays
        },
        joinDate: formData.joinDate,
        expiryDate: expiryDate.toISOString().split('T')[0],
      }

      if (editingMember) {
        await firestoreDb.updateMember(editingMember.id, memberData)
        toast.success("Personnel record updated")
      } else {
        await firestoreDb.addMember(memberData)
        toast.success("New personnel drafted")
      }

      setIsAddDialogOpen(false)
      fetchData()
      setFormData({ name: "", email: "", phone: "", planId: "", joinDate: new Date().toISOString().split('T')[0] })
      setEditingMember(null)
    } catch (error) {
      toast.error("Critical: Database sync failed")
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Terminate this membership record? This action is irreversible.")) {
      try {
        await firestoreDb.deleteMember(id)
        setMembers(members.filter(m => m.id !== id))
        toast.success("Record expunged")
      } catch (error) {
        toast.error("Failed to expunge record")
      }
    }
  }

  const handleEdit = (member: Member) => {
    setEditingMember(member)
    setFormData({
      name: member.name,
      email: member.email || "",
      phone: member.phone || "",
      planId: member.plan?.id || "",
      joinDate: member.joinDate,
    })
    setIsAddDialogOpen(true)
  }

  const handleExport = () => {
    const exportData = members.map(m => ({
      Name: m.name,
      Email: m.email,
      Phone: m.phone,
      Plan: m.plan?.name || 'N/A',
      Status: m.status,
      JoinDate: m.joinDate,
      ExpiryDate: m.expiryDate
    }))

    const csv = Papa.unparse(exportData)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `universal_members_${new Date().toISOString().split('T')[0]}.csv`)
    link.click()
    toast.success("Intel exported successfully")
  }

  const filteredMembers = (members || []).filter(member => {
    const name = member.name || ""
    const email = member.email || ""
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || member.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl font-black uppercase tracking-tighter text-white italic leading-tight">
              Personnel <span className="text-yellow-400">Registry</span>
            </h2>
            <div className="flex items-center gap-2">
              <span className="h-1 w-8 bg-yellow-400 rounded-full" />
              <p className="text-gray-500 text-[10px] font-black tracking-[0.2em] uppercase">
                Active Members: {members.filter(m => m.status === 'ACTIVE').length}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={handleExport}
              variant="outline"
              className="bg-zinc-900 border-yellow-400/20 text-yellow-400 hover:bg-yellow-400 hover:text-black font-bold uppercase text-[10px] tracking-widest rounded-xl transition-all h-12 px-6 group border shadow-lg"
            >
              <Download className="h-4 w-4 mr-2 transition-transform group-hover:translate-y-0.5" />
              Intelligence Export
            </Button>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setEditingMember(null)
                    setFormData({ name: "", email: "", phone: "", planId: "", joinDate: new Date().toISOString().split('T')[0] })
                  }}
                  className="bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter text-sm rounded-xl h-12 px-6 shadow-[0_0_20px_rgba(250,204,21,0.25)] hover:scale-105 transition-all"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Draft Personnel
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-950 border-yellow-400/20 text-white rounded-3xl max-w-md shadow-2xl">
                <DialogHeader>
                  <div className="p-3 bg-yellow-400 w-fit rounded-2xl mb-4">
                    <Dumbbell className="h-6 w-6 text-black" />
                  </div>
                  <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
                    {editingMember ? "Re-evaluate" : "Draft"} <span className="text-yellow-400">Personnel</span>
                  </DialogTitle>
                  <DialogDescription className="text-gray-500 text-xs font-medium uppercase tracking-widest mt-1">
                    Enter tactical details for the member profile
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Full Identity</Label>
                    <Input
                      placeholder="EX: JOHN CONNOR"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Comm Channel</Label>
                      <Input
                        placeholder="EMAIL@GYM.COM"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Secure Line</Label>
                      <Input
                        placeholder="+1 234..."
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Training Program</Label>
                    <Select value={formData.planId} onValueChange={val => setFormData({ ...formData, planId: val })}>
                      <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-12 focus:ring-yellow-400">
                        <SelectValue placeholder="SELECT PROGRAM" />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-950 border-yellow-400/20 text-white">
                        {plans.map(plan => (
                          <SelectItem key={plan.id} value={plan.id} className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-xs">
                            {plan.name} (${plan.price})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Deployment Date</Label>
                    <Input
                      type="date"
                      value={formData.joinDate}
                      onChange={e => setFormData({ ...formData, joinDate: e.target.value })}
                      className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400"
                    />
                  </div>
                  <Button type="submit" className="w-full h-14 bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter text-lg rounded-xl mt-4 shadow-xl">
                    Finalize Deployment
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card className="bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md overflow-hidden rounded-[2.5rem] border shadow-2xl">
          <div className="p-8 border-b border-yellow-400/10 bg-black/40 flex flex-col md:flex-row gap-6 md:items-center">
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 group-focus-within:text-yellow-400 transition-colors" />
              <Input
                placeholder="PURSUIT PERSONNEL IDENTITY..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-14 bg-white/5 border-white/10 text-white placeholder:text-gray-600 rounded-2xl focus-visible:ring-yellow-400/50 transition-all border shadow-inner h-14 uppercase font-bold tracking-widest text-xs"
              />
            </div>
            <div className="flex items-center gap-3">
              <Label className="text-[10px] font-black uppercase text-gray-500 tracking-widest hidden lg:block">Status Filter</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-white/5 border-white/10 rounded-2xl h-14 w-full md:w-52 focus:ring-yellow-400 font-bold uppercase text-xs tracking-widest">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-yellow-400" />
                    <SelectValue placeholder="ALL STATUS" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-zinc-950 border-yellow-400/20 text-white">
                  <SelectItem value="all" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest">ALL PERSONNEL</SelectItem>
                  <SelectItem value="ACTIVE" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest text-green-500">ACTIVE ONLY</SelectItem>
                  <SelectItem value="EXPIRING_SOON" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest text-yellow-500">EXPIRING SOON</SelectItem>
                  <SelectItem value="EXPIRED" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest text-red-500">EXPIRED ONLY</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-black/60 border-b border-yellow-400/10">
                  <TableRow className="border-none hover:bg-transparent">
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Identity</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Personnel Status</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Security Line</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Contract Expiry</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10 text-right">Ops</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-40">
                        <div className="flex flex-col items-center gap-6">
                          <div className="relative">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-yellow-400 border-white/10 shadow-[0_0_30px_rgba(250,204,21,0.2)]"></div>
                            <Dumbbell className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-yellow-400 animate-pulse" />
                          </div>
                          <span className="text-sm font-black text-gray-400 uppercase tracking-[0.4em] animate-pulse">Syncing Encrypted Database...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredMembers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-40 text-gray-500 font-bold uppercase tracking-[0.3em] italic">
                        No tactical records detected in sector.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredMembers.map((member) => (
                      <TableRow key={member.id} className="border-b border-white/5 hover:bg-yellow-400/[0.03] transition-colors group cursor-default">
                        <TableCell className="py-8 px-10">
                          <div className="flex items-center gap-6">
                            <div className="relative group-hover:scale-110 transition-transform duration-500">
                              <div className="h-14 w-14 rounded-2xl bg-zinc-800 flex items-center justify-center border border-white/10 group-hover:border-yellow-400/50 transition-colors shadow-xl">
                                <span className="text-xl font-black text-white group-hover:text-yellow-400">{(member.name?.[0] || "P").toUpperCase()}</span>
                              </div>
                              <div className={cn(
                                "absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-zinc-950",
                                member.status === 'ACTIVE' ? "bg-yellow-400" : "bg-red-500"
                              )} />
                            </div>
                            <div>
                              <p className="font-black text-white text-base group-hover:translate-x-1 transition-transform uppercase tracking-tight">{member.name}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Mail className="h-3 w-3 text-gray-600" />
                                <p className="text-[10px] text-gray-500 font-mono tracking-tight lowercase">{member.email || "NO-IDENTITY@SECURE.COM"}</p>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-8 px-10">
                          <div className="flex flex-col gap-2">
                            <Badge variant="outline" className="bg-yellow-400/[0.08] border-yellow-400/20 text-yellow-400 font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-lg w-fit">
                              {member.plan?.name || "AD-HOC"}
                            </Badge>
                            <div className="flex items-center gap-1.5">
                              <div className={cn("h-1.5 w-1.5 rounded-full", member.status === 'ACTIVE' ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" : "bg-red-500 shadow-[0_0_8px_rgba(239,44,44,0.5)]")} />
                              <span className={cn("text-[10px] font-black uppercase tracking-widest", member.status === 'ACTIVE' ? "text-green-500" : "text-red-500")}>{member.status}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-8 px-10">
                          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/[0.03] rounded-xl border border-white/5">
                            <Phone className="h-4 w-4 text-gray-500" />
                            <span className="text-xs font-mono font-bold text-gray-300 tracking-tighter">{member.phone || "--- --- ----"}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-8 px-10">
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-white">{new Date(member.expiryDate).toLocaleDateString()}</span>
                            <span className={cn(
                              "text-[10px] font-black uppercase mt-1 tracking-widest flex items-center gap-1.5",
                              getDaysUntilExpiry(member.expiryDate) < 7 ? "text-red-500 animate-pulse" : "text-yellow-400/60"
                            )}>
                              <Calendar className="h-3 w-3" />
                              {getDaysUntilExpiry(member.expiryDate)} Nodes Remaining
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="py-8 px-10 text-right">
                          <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(member)}
                              className="h-10 w-10 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-xl border border-transparent hover:border-yellow-400/20 transition-all"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(member.id)}
                              className="h-10 w-10 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl border border-transparent hover:border-red-500/20 transition-all"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
