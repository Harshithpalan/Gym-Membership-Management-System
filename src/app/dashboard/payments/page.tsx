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
  Receipt,
  DollarSign,
  Calendar,
  User,
  Filter,
  Download,
  Eye,
  TrendingUp,
  Dumbbell
} from "lucide-react"
import { formatCurrency, formatDate, generateReceiptNumber, cn } from "@/lib/utils"
import { toast } from "sonner"
import { firestoreDb } from "@/lib/firebase"
import Papa from "papaparse"

interface Payment {
  id: string
  member: {
    id: string
    name: string
    email?: string
  }
  amount: number
  status: 'PAID' | 'PENDING' | 'OVERDUE'
  paidAt: string
  monthKey: string
  receiptNumber?: string
  createdAt: string
}

interface Member {
  id: string
  name: string
  email?: string
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [viewingPayment, setViewingPayment] = useState<Payment | null>(null)
  const [formData, setFormData] = useState({
    memberId: "",
    amount: "",
    status: "PAID",
    paidAt: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    fetchPayments()
    fetchMembers()
  }, [])

  const fetchPayments = async () => {
    try {
      setLoading(true)
      const paymentsData = await firestoreDb.getPayments() || []
      const formattedPayments = (paymentsData as any[]).map(record => {
        // Safe date handling
        const rawPaidAt = record.paidAt?.toDate ? record.paidAt.toDate() : record.paidAt;
        const rawCreatedAt = record.createdAt?.toDate ? record.createdAt.toDate() : record.createdAt;

        return {
          ...record,
          paidAt: rawPaidAt instanceof Date ? rawPaidAt.toISOString().split('T')[0] : (typeof rawPaidAt === 'string' ? rawPaidAt : ""),
          createdAt: rawCreatedAt instanceof Date ? rawCreatedAt.toISOString() : (typeof rawCreatedAt === 'string' ? rawCreatedAt : new Date().toISOString()),
        }
      })
      setPayments(formattedPayments as Payment[])
    } catch (error) {
      console.error("Error fetching payments:", error)
      toast.error("Intelligence Link Offline")
    } finally {
      setLoading(false)
    }
  }

  const fetchMembers = async () => {
    try {
      const membersData = await firestoreDb.getMembers() || []
      setMembers(membersData as any as Member[])
    } catch (error) {
      console.error("Error fetching members:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const selectedMember = members.find(m => m.id === formData.memberId)
      if (!selectedMember) {
        toast.error("Select Personnel")
        return
      }

      const receiptNumber = generateReceiptNumber()
      const paymentData = {
        member: {
          id: selectedMember.id,
          name: selectedMember.name,
          email: selectedMember.email || ""
        },
        amount: parseFloat(formData.amount),
        status: formData.status as 'PAID' | 'PENDING' | 'OVERDUE',
        paidAt: formData.paidAt,
        monthKey: formData.paidAt.substring(0, 7),
        receiptNumber,
        createdAt: new Date().toISOString()
      }

      await firestoreDb.addPayment(paymentData)
      toast.success("Transaction Securely Recorded")
      setIsAddDialogOpen(false)
      fetchPayments()
      setFormData({ memberId: "", amount: "", status: "PAID", paidAt: new Date().toISOString().split('T')[0] })
    } catch (error) {
      toast.error("Financial Uplink Failed")
    }
  }

  const filteredPayments = (payments || []).filter(payment => {
    const memberName = payment.member?.name || "Unknown Personnel"
    const receiptNumber = payment.receiptNumber || ""
    const matchesSearch = memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receiptNumber.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalRevenue = (payments || [])
    .filter(p => p.status === 'PAID')
    .reduce((sum, p) => sum + (p.amount || 0), 0)

  const pendingAmount = (payments || [])
    .filter(p => p.status === 'PENDING')
    .reduce((sum, p) => sum + (p.amount || 0), 0)

  const handleExport = () => {
    const exportData = filteredPayments.map(p => ({
      Member: p.member.name,
      Amount: p.amount,
      Status: p.status,
      PaidAt: p.paidAt,
      Receipt: p.receiptNumber
    }))

    const csv = Papa.unparse(exportData)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `universal_finance_${new Date().toISOString().split('T')[0]}.csv`)
    link.click()
    toast.success("Financial Intel Exported")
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
              Financial <span className="text-yellow-400">Ledger</span>
            </h2>
            <div className="flex items-center gap-2">
              <span className="h-1 w-8 bg-yellow-400 rounded-full" />
              <p className="text-gray-500 text-[10px] font-black tracking-[0.2em] uppercase">
                Total Processed Transactions: {payments.length}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleExport} variant="outline" className="bg-zinc-900 border-yellow-400/20 text-yellow-400 hover:bg-yellow-400 hover:text-black font-bold uppercase text-[10px] tracking-widest rounded-xl h-12 px-6 border shadow-lg">
              <Download className="h-4 w-4 mr-2" />
              Ledger Export
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter text-sm rounded-xl h-12 px-6 shadow-[0_0_20px_rgba(250,204,21,0.25)] hover:scale-105 transition-all">
                  <Plus className="h-5 w-5 mr-2" />
                  Record Intake
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-950 border-yellow-400/20 text-white rounded-3xl max-w-md shadow-2xl">
                <DialogHeader>
                  <div className="p-3 bg-yellow-400 w-fit rounded-2xl mb-4">
                    <DollarSign className="h-6 w-6 text-black" />
                  </div>
                  <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
                    Capture <span className="text-yellow-400">Intake</span>
                  </DialogTitle>
                  <DialogDescription className="text-gray-500 text-xs font-medium uppercase tracking-widest mt-1">
                    VERIFY PERSONNEL AND TRANSACTION AMOUNT
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Personnel Identity</Label>
                    <Select value={formData.memberId} onValueChange={(val) => setFormData({ ...formData, memberId: val })}>
                      <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-12 focus:ring-yellow-400 uppercase font-black text-xs">
                        <SelectValue placeholder="SELECT PERSONNEL" />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-950 border-yellow-400/20 text-white">
                        {(members || []).map((member) => (
                          <SelectItem key={member.id} value={member.id} className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-tight py-3">
                            <div className="flex justify-between items-center w-full gap-8">
                              <span>{member.name || "Unknown"}</span>
                              <span className="text-gray-500 font-mono text-[8px] opacity-60">ID: {(member.id || "").slice(0, 6).toUpperCase()}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Credits ($)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400 font-bold"
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Status</Label>
                      <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val })}>
                        <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-12 focus:ring-yellow-400 uppercase font-black text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-950 border-yellow-400/20 text-white">
                          <SelectItem value="PAID" className="text-green-500">PAID</SelectItem>
                          <SelectItem value="PENDING" className="text-yellow-500">PENDING</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Transaction Node (Date)</Label>
                    <Input
                      type="date"
                      value={formData.paidAt}
                      onChange={(e) => setFormData({ ...formData, paidAt: e.target.value })}
                      className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400 font-bold tracking-widest"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full h-14 bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter text-lg rounded-xl mt-4 shadow-xl">
                    Finalize Transaction
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-yellow-400 border-none relative overflow-hidden group shadow-[0_10px_30px_rgba(250,204,21,0.15)] rounded-3xl">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <TrendingUp className="h-16 w-16 text-black" strokeWidth={3} />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-black uppercase tracking-[0.2em]">Total Intake Gains</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-black tracking-tighter leading-none italic">{formatCurrency(totalRevenue)}</div>
              <p className="text-[9px] text-black/60 mt-2 font-bold uppercase tracking-widest">Verified Revenue Stream</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-950 border-yellow-400/10 border relative overflow-hidden group rounded-3xl backdrop-blur-xl">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Calendar className="h-16 w-16 text-yellow-400" />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Pending Credits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-white tracking-tighter leading-none italic">{formatCurrency(pendingAmount)}</div>
              <p className="text-[9px] text-yellow-500 mt-2 font-bold uppercase tracking-widest">Unrealized Intake Assets</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-white/5 border relative overflow-hidden group rounded-3xl backdrop-blur-xl">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Receipt className="h-16 w-16 text-white" />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Transact Frequency</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-white tracking-tighter leading-none italic">{payments.length}</div>
              <p className="text-[9px] text-gray-500 mt-2 font-bold uppercase tracking-widest">Successful Nodes Logged</p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md overflow-hidden rounded-[2.5rem] border shadow-2xl">
          <div className="p-8 border-b border-yellow-400/10 bg-black/40 flex flex-col md:flex-row gap-6 md:items-center">
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 group-focus-within:text-yellow-400 transition-colors" />
              <Input
                placeholder="PROBE LEDGER RECORDS..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-14 bg-white/5 border-white/10 text-white placeholder:text-gray-600 rounded-2xl focus-visible:ring-yellow-400/50 transition-all border shadow-inner h-14 uppercase font-bold tracking-widest text-xs"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-white/5 border-white/10 rounded-2xl h-14 w-full md:w-52 focus:ring-yellow-400 font-bold uppercase text-xs tracking-widest shadow-inner">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-yellow-400" />
                  <SelectValue placeholder="LEDGER FILTER" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-zinc-950 border-yellow-400/20 text-white">
                <SelectItem value="all" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest">FULL LEDGER</SelectItem>
                <SelectItem value="PAID" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest text-green-500">PAID ONLY</SelectItem>
                <SelectItem value="PENDING" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest text-yellow-500">PENDING ONLY</SelectItem>
                <SelectItem value="OVERDUE" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest text-red-500">OVERDUE ONLY</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-black/60 border-b border-yellow-400/10">
                <TableRow className="border-none hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Personnel Node</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Receipt ID</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Intake Node</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Credits</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10 text-right">Ops</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => (
                  <TableRow key={payment.id} className="border-b border-white/5 hover:bg-yellow-400/[0.03] transition-colors group cursor-default">
                    <TableCell className="py-8 px-10">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-zinc-800 border border-white/10 flex items-center justify-center">
                          <User className="h-5 w-5 text-gray-400 group-hover:text-yellow-400 transition-colors" />
                        </div>
                        <div>
                          <p className="font-black text-white text-sm uppercase tracking-tight">{payment.member?.name || "REDACTED"}</p>
                          <p className="text-[10px] text-gray-500 font-mono tracking-tight lowercase">{payment.member?.email || "N/A"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-8 px-10">
                      <code className="bg-white/[0.03] border border-white/5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-yellow-400/80">
                        {payment.receiptNumber || "UNIDENTIFIED"}
                      </code>
                    </TableCell>
                    <TableCell className="py-8 px-10">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-black text-gray-300 uppercase">{payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : "---"}</span>
                        <Badge variant="outline" className={cn(
                          "text-[9px] font-black uppercase tracking-widest px-3 py-0.5 rounded-full border shadow-sm w-fit",
                          payment.status === 'PAID' ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                        )}>
                          {payment.status || "UNKNOWN"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="py-8 px-10">
                      <div className="text-xl font-black text-white italic tracking-tighter">
                        <span className="text-yellow-400 text-sm mr-1">$</span>{payment.amount || "0.00"}
                      </div>
                    </TableCell>
                    <TableCell className="py-8 px-10 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setViewingPayment(payment)}
                        className="h-12 w-12 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-2xl border border-transparent hover:border-yellow-400/20 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Eye className="h-5 w-5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {filteredPayments.length === 0 && (
          <Card className="bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md overflow-hidden rounded-[2.5rem] border shadow-2xl">
            <CardContent className="p-12 text-center">
              <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-white">No payments found</h3>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Get started by recording your first payment"}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Receipt View Dialog */}
        <Dialog open={!!viewingPayment} onOpenChange={() => setViewingPayment(null)}>
          <DialogContent className="bg-zinc-950 border-yellow-400/10 text-white rounded-[2.5rem] max-w-sm shadow-[0_0_50px_rgba(0,0,0,0.8)] border p-0 overflow-hidden">
            {viewingPayment && (
              <div className="flex flex-col">
                <div className="p-8 bg-black/40 border-b border-yellow-400/10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 bg-yellow-400 w-fit rounded-full -translate-y-1/2 translate-x-1/2 scale-150 blur-xl" />
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-2">
                      <Dumbbell className="h-4 w-4 text-yellow-400" />
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500">Universal Ops Intel</span>
                    </div>
                    <h2 className="text-2xl font-black uppercase italic tracking-tighter leading-none">
                      Payment <span className="text-yellow-400">Captured</span>
                    </h2>
                  </div>
                </div>

                <div className="p-8 space-y-6">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                      <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Receipt Designation</p>
                      <p className="text-sm font-mono font-bold text-yellow-400">{viewingPayment.receiptNumber || "UNIDENTIFIED"}</p>
                    </div>
                    <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                      <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Target Identity</p>
                      <p className="text-sm font-black text-white uppercase">{viewingPayment.member?.name || "REDACTED"}</p>
                    </div>
                    <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                      <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Temporal Node</p>
                      <p className="text-sm font-black text-white uppercase">{viewingPayment.paidAt ? new Date(viewingPayment.paidAt).toLocaleDateString() : "---"}</p>
                    </div>
                    <div className="p-6 bg-yellow-400 rounded-3xl text-center shadow-[0_10px_20px_rgba(250,204,21,0.2)]">
                      <p className="text-[10px] font-black text-black/60 uppercase tracking-widest mb-1">Credits Processed</p>
                      <p className="text-4xl font-black text-black italic tracking-tighter leading-none">
                        <span className="text-xl mr-1">$</span>{viewingPayment.amount || "0.00"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-black/40 border-t border-yellow-400/10 text-center">
                  <p className="text-[9px] font-bold text-gray-600 uppercase tracking-[0.2em]">Transaction Verified & Encrypted</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
