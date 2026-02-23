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
  Search,
  UserCheck,
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Filter,
  Dumbbell
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { firestoreDb } from "@/lib/firebase"

interface AttendanceRecord {
  id: string
  member: {
    id: string
    name: string
    email?: string
  }
  date: string
  present: boolean
  viaQr: boolean
  createdAt: string
}

interface Member {
  id: string
  name: string
  email?: string
}

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0])
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isMarkDialogOpen, setIsMarkDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    memberId: "",
    date: new Date().toISOString().split('T')[0],
    present: true,
  })

  useEffect(() => {
    fetchAttendance()
    fetchMembers()
  }, [])

  const fetchAttendance = async () => {
    try {
      setLoading(true)
      const attendanceData = await firestoreDb.getAttendance() || []
      const formattedAttendance = (attendanceData as any[]).map(record => {
        // Safe date handling
        const rawDate = record.date?.toDate ? record.date.toDate() : record.date;
        const rawCreatedAt = record.createdAt?.toDate ? record.createdAt.toDate() : record.createdAt;

        return {
          ...record,
          date: rawDate instanceof Date ? rawDate.toISOString().split('T')[0] : (typeof rawDate === 'string' ? rawDate : ""),
          createdAt: rawCreatedAt instanceof Date ? rawCreatedAt.toISOString() : (typeof rawCreatedAt === 'string' ? rawCreatedAt : new Date().toISOString()),
        }
      })
      setAttendance(formattedAttendance as AttendanceRecord[])
    } catch (error) {
      console.error("Error fetching attendance:", error)
      toast.error("Attendance Signal Lost")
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
        toast.error("Personnel Unknown")
        return
      }

      // Guard: Duplicate deployment check
      const isAlreadyMarked = (attendance || []).some(
        record => record.member?.id === formData.memberId && record.date === formData.date
      )

      if (isAlreadyMarked) {
        toast.error(`Personnel ${selectedMember.name} Already Accounted For Today`)
        return
      }

      const attendanceData = {
        member: {
          id: selectedMember.id,
          name: selectedMember.name,
          email: selectedMember.email || ""
        },
        date: formData.date,
        present: formData.present,
        viaQr: false,
      }

      await firestoreDb.addAttendance(attendanceData)
      toast.success(`Personnel ${selectedMember.name} Accounted For`)
      setIsMarkDialogOpen(false)
      fetchAttendance()
      setFormData({ memberId: "", date: new Date().toISOString().split('T')[0], present: true })
    } catch (error) {
      toast.error("Deployment Log Failure")
    }
  }

  const filteredAttendance = attendance.filter(record => {
    const memberName = record.member?.name || "Unknown Personnel"
    const matchesSearch = memberName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDate = !dateFilter || record.date === dateFilter
    const matchesStatus = statusFilter === "all" ||
      (statusFilter === "present" && record.present) ||
      (statusFilter === "absent" && !record.present)
    return matchesSearch && matchesDate && matchesStatus
  })

  const todayAttendance = attendance.filter(a => a.date === new Date().toISOString().split('T')[0])
  const presentToday = todayAttendance.filter(a => a.present).length
  const attendanceRate = todayAttendance.length > 0 ? Math.round((presentToday / todayAttendance.length) * 100) : 0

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
              Deployment <span className="text-yellow-400">Sync</span>
            </h2>
            <div className="flex items-center gap-2">
              <span className="h-1 w-8 bg-yellow-400 rounded-full" />
              <p className="text-gray-500 text-[10px] font-black tracking-[0.2em] uppercase">
                Temporal Registry For: {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
          <Dialog open={isMarkDialogOpen} onOpenChange={setIsMarkDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter text-sm rounded-xl h-12 px-6 shadow-[0_0_20px_rgba(250,204,21,0.25)] hover:scale-105 transition-all">
                <UserCheck className="h-5 w-5 mr-2" />
                Initialize Deployment
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-zinc-950 border-yellow-400/20 text-white rounded-3xl max-w-md shadow-2xl">
              <DialogHeader>
                <div className="p-3 bg-yellow-400 w-fit rounded-2xl mb-4">
                  <UserCheck className="h-6 w-6 text-black" />
                </div>
                <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
                  Mark <span className="text-yellow-400">Presence</span>
                </DialogTitle>
                <DialogDescription className="text-gray-500 text-xs font-medium uppercase tracking-widest mt-1">
                  VERIFY PERSONNEL DEPLOYMENT STATUS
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
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Deployment Node (Date)</Label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(event) => setFormData({ ...formData, date: event.target.value })}
                    className="bg-white/5 border-white/10 rounded-xl h-12 focus-visible:ring-yellow-400 font-bold"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase text-gray-500 ml-1">Status Protocol</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      onClick={() => setFormData({ ...formData, present: true })}
                      className={cn(
                        "h-12 rounded-xl font-black uppercase tracking-widest border transition-all",
                        formData.present ? "bg-green-500/20 border-green-500 text-green-500" : "bg-white/5 border-white/10 text-gray-500"
                      )}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Present
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setFormData({ ...formData, present: false })}
                      className={cn(
                        "h-12 rounded-xl font-black uppercase tracking-widest border transition-all",
                        !formData.present ? "bg-red-500/20 border-red-500 text-red-500" : "bg-white/5 border-white/10 text-gray-500"
                      )}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Absent
                    </Button>
                  </div>
                </div>
                <Button type="submit" className="w-full h-14 bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-tighter text-lg rounded-xl mt-4 shadow-xl">
                  Commit To Ledger
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-zinc-900/50 border-white/5 border relative overflow-hidden group rounded-3xl backdrop-blur-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Total Logged</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-white tracking-tighter italic">{todayAttendance.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-green-500/20 border relative overflow-hidden group rounded-3xl backdrop-blur-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-green-500/60 uppercase tracking-[0.2em]">Present Intake</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-green-500 tracking-tighter italic">{presentToday}</div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-red-500/20 border relative overflow-hidden group rounded-3xl backdrop-blur-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-red-500/60 uppercase tracking-[0.2em]">Absent Nodes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-red-500 tracking-tighter italic">{todayAttendance.length - presentToday}</div>
            </CardContent>
          </Card>

          <Card className="bg-yellow-400 border-none relative overflow-hidden group rounded-3xl shadow-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-black/60 uppercase tracking-[0.2em]">Efficiency Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-black tracking-tighter italic">{attendanceRate}%</div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-zinc-900/40 border-yellow-400/10 backdrop-blur-md overflow-hidden rounded-[2.5rem] border shadow-2xl">
          <div className="p-8 border-b border-yellow-400/10 bg-black/40 flex flex-col md:flex-row gap-6 md:items-center">
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 group-focus-within:text-yellow-400 transition-colors" />
              <Input
                placeholder="PROBE DEPLOYMENT RECORDS..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-14 bg-white/5 border-white/10 text-white placeholder:text-gray-600 rounded-2xl focus-visible:ring-yellow-400/50 transition-all border shadow-inner h-14 uppercase font-bold tracking-widest text-xs"
              />
            </div>
            <div className="flex flex-col md:flex-row gap-3">
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="bg-white/5 border-white/10 rounded-2xl h-14 w-full md:w-52 focus:ring-yellow-400 font-bold uppercase text-xs tracking-widest shadow-inner text-white"
              />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-white/5 border-white/10 rounded-2xl h-14 w-full md:w-52 focus:ring-yellow-400 font-bold uppercase text-xs tracking-widest shadow-inner">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-yellow-400" />
                    <SelectValue placeholder="LOG FILTER" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-zinc-950 border-yellow-400/20 text-white">
                  <SelectItem value="all" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest">FULL LOG</SelectItem>
                  <SelectItem value="present" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest text-green-500">PRESENT ONLY</SelectItem>
                  <SelectItem value="absent" className="focus:bg-yellow-400 focus:text-black font-bold uppercase text-[10px] tracking-widest text-red-500">ABSENT ONLY</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-black/60 border-b border-yellow-400/10">
                <TableRow className="border-none hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Personnel Node</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Temporal Node</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Status Protocol</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10">Auth Type</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 py-6 px-10 text-right">Commit Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAttendance.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-40 text-gray-500 font-bold uppercase tracking-[0.3em] italic">
                      Zero deployments detected for this temporal node.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAttendance.map((record) => (
                    <TableRow key={record.id} className="border-b border-white/5 hover:bg-yellow-400/[0.03] transition-colors group cursor-default">
                      <TableCell className="py-8 px-10">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "h-10 w-10 rounded-xl flex items-center justify-center border",
                            record.present ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"
                          )}>
                            {record.present ? <CheckCircle className="h-5 w-5 text-green-500" /> : <XCircle className="h-5 w-5 text-red-500" />}
                          </div>
                          <span className="font-black text-white text-sm uppercase">{record.member?.name || "REDACTED"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-8 px-10">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{record.date || "---"}</span>
                      </TableCell>
                      <TableCell className="py-8 px-10">
                        <Badge variant="outline" className={cn(
                          "text-[9px] font-black uppercase tracking-widest px-4 py-1 rounded-full",
                          record.present ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
                        )}>
                          {record.present ? 'VERIFIED' : 'NEGATED'}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-8 px-10">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3 text-gray-600" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase">{record.viaQr ? 'QR-BIOMETRIC' : 'MANUAL-AUTH'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-8 px-10 text-right">
                        <span className="text-[10px] font-mono text-gray-600">
                          {record.createdAt ? new Date(record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "--:--"}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
