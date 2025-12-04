"use client"

import { useState, useEffect } from "react"
import type { User } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { LogOut, Users, FileText, Container, Clock, CheckCircle, AlertCircle, Eye } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { InspectionForm } from "@/components/inspection-form"
import dynamic from "next/dynamic"

const VerificationDocument = dynamic(
  () => import("@/components/verification-document").then((mod) => mod.VerificationDocument),
  { loading: () => <p>Loading document...</p> }
)
import { UserManagement } from "@/components/user-management"
import type { Inspection, InspectionData } from "@/types/inspection"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface UserData {
  id: string
  name: string
  email: string
  role: "admin" | "verificator"
}

export function AdminDashboard({ user }: { user: User }) {
  const [inspections, setInspections] = useState<Inspection[]>([])
  const [users, setUsers] = useState<UserData[]>([])
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null)
  const [documentSelection, setDocumentSelection] = useState<Inspection[]>([])
  const [showDocumentPreview, setShowDocumentPreview] = useState(false)
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [reviewingInspection, setReviewingInspection] = useState<Inspection | null>(null)
  const [adminNotes, setAdminNotes] = useState("")
  const { logout } = useAuth()
  const router = useRouter()

  const loadData = async () => {
    // Load inspections
    try {
      const res = await fetch("/api/inspections")
      if (!res.ok) throw new Error("Failed to fetch inspections")
      const data = await res.json()
      setInspections(data)
    } catch (error) {
      console.error("Failed to load inspections:", error)
    }

    // Load users (still from localStorage for now as per plan, or mock)
    const savedUsers = localStorage.getItem("users")
    if (savedUsers) {
      try {
        const allUsers = JSON.parse(savedUsers)
        if (Array.isArray(allUsers)) {
          setUsers(allUsers.map(({ password, ...rest }: any) => rest))
        } else {
          setUsers([])
        }
      } catch (e) {
        console.error("Failed to load users:", e)
        setUsers([])
      }
    }
  }

  useEffect(() => {
    loadData()
    // Poll for new submissions
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const handleSaveInspection = async (newInspection: InspectionData) => {
    try {
      const res = await fetch("/api/inspections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newInspection,
          createdBy: user.name,
          status: "approved", // Admin created is auto-approved
        }),
      })

      if (!res.ok) throw new Error("Failed to save")

      const savedInspection = await res.json()
      setInspections((prev) => [savedInspection, ...prev])
      alert("Inspection saved successfully!")
    } catch (error) {
      console.error("Error saving inspection:", error)
      alert("Gagal menyimpan data. Silakan coba lagi.")
    }
  }

  // Handle selection from InspectionForm (InspectionData)
  const handleSelectInspection = (data: InspectionData) => {
    // Create a temporary Inspection object for preview
    const tempInspection: Inspection = {
      ...data,
      id: 0, // Placeholder
      createdBy: user.name,
      createdAt: new Date().toISOString(),
      status: "approved"
    }
    setSelectedInspection(tempInspection)
  }

  const toggleDocumentSelection = (inspection: Inspection) => {
    setDocumentSelection((prev) => {
      const exists = prev.find((i) => i.id === inspection.id)
      if (exists) {
        return prev.filter((i) => i.id !== inspection.id)
      } else {
        if (prev.length >= 10) {
          alert("Maximum 10 documents can be selected at once.")
          return prev
        }
        return [...prev, inspection]
      }
    })
  }

  const clearDocumentSelection = () => {
    setDocumentSelection([])
  }

  const handleOpenReview = (inspection: Inspection) => {
    setReviewingInspection(inspection)
    setAdminNotes(inspection.adminNotes || "")
    setReviewDialogOpen(true)
  }

  const handleApprove = async () => {
    if (!reviewingInspection) return

    try {
      const res = await fetch(`/api/inspections/${reviewingInspection.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "approved",
          adminNotes: adminNotes || null,
        }),
      })

      if (!res.ok) throw new Error("Failed to approve")

      const updatedInspection = await res.json()
      setInspections((prev) =>
        prev.map((i) => (i.id === updatedInspection.id ? updatedInspection : i))
      )

      setReviewDialogOpen(false)
      setReviewingInspection(null)
      setAdminNotes("")
    } catch (error) {
      console.error("Error approving inspection:", error)
      alert("Gagal memproses data.")
    }
  }

  const handleRequestCorrection = async () => {
    if (!reviewingInspection || !adminNotes.trim()) return

    try {
      const res = await fetch(`/api/inspections/${reviewingInspection.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "needs_correction",
          adminNotes: adminNotes,
        }),
      })

      if (!res.ok) throw new Error("Failed to request correction")

      const updatedInspection = await res.json()
      setInspections((prev) =>
        prev.map((i) => (i.id === updatedInspection.id ? updatedInspection : i))
      )

      setReviewDialogOpen(false)
      setReviewingInspection(null)
      setAdminNotes("")
    } catch (error) {
      console.error("Error requesting correction:", error)
      alert("Gagal memproses data.")
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        )
      case "approved":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        )
      case "needs_correction":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            <AlertCircle className="h-3 w-3 mr-1" />
            Needs Correction
          </Badge>
        )
      default:
        return <Badge variant="secondary">Unknown</Badge>
    }
  }

  const totalInspections = inspections.length
  const verificators = users.filter((u) => u.role === "verificator").length
  const pendingCount = inspections.filter((i) => i.status === "pending").length
  const approvedCount = inspections.filter((i) => i.status === "approved").length
  const correctionCount = inspections.filter((i) => i.status === "needs_correction").length

  const pendingInspections = inspections.filter((i) => i.status === "pending")

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground sticky top-0 z-10 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-sm opacity-90">Container Inspection System</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-right">
              <p className="font-semibold">{user.name}</p>
              <p className="opacity-75">Administrator</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="bg-white text-primary hover:bg-gray-100 border-white"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Container className="h-4 w-4" />
                Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalInspections}</p>
              <p className="text-xs text-muted-foreground mt-1">inspections</p>
            </CardContent>
          </Card>

          <Card className={pendingCount > 0 ? "border-yellow-300 bg-yellow-50/50" : ""}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-yellow-600" />
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-yellow-600">{pendingCount}</p>
              <p className="text-xs text-muted-foreground mt-1">needs review</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                Approved
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">{approvedCount}</p>
              <p className="text-xs text-muted-foreground mt-1">verified</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" />
                Officers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{verificators}</p>
              <p className="text-xs text-muted-foreground mt-1">verificators</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="review" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="review" className="relative">
              <Clock className="h-4 w-4 mr-2" />
              Review
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-yellow-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="form">New Inspection</TabsTrigger>
            <TabsTrigger value="history">
              <FileText className="h-4 w-4 mr-2" />
              All Data
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-2" />
              Users
            </TabsTrigger>
          </TabsList>

          <TabsContent value="review" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-yellow-600" />
                  Pending Review
                </CardTitle>
                <CardDescription>
                  Review and approve inspections submitted by field officers ({pendingCount} pending)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pendingInspections.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <p className="text-lg font-medium">All caught up!</p>
                    <p className="text-muted-foreground">No pending inspections to review</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingInspections.map((inspection) => (
                      <Card key={inspection.id} className="border-yellow-200 bg-yellow-50/30">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <input
                                  type="checkbox"
                                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                  checked={documentSelection.some((i) => i.id === inspection.id)}
                                  onChange={() => toggleDocumentSelection(inspection)}
                                />
                                <h3 className="font-semibold text-lg">{inspection.shipperName}</h3>
                                {getStatusBadge(inspection.status)}
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground mb-2">
                                <p>
                                  Commodity:{" "}
                                  <span className="font-medium text-foreground">{inspection.commodityType}</span>
                                </p>
                                <p>
                                  Officer: <span className="font-medium text-foreground">{inspection.createdBy}</span>
                                </p>
                                <p>
                                  Date:{" "}
                                  <span className="font-medium text-foreground">
                                    {new Date(inspection.createdAt).toLocaleString("id-ID")}
                                  </span>
                                </p>
                                {inspection.location && (
                                  <p>
                                    Location:{" "}
                                    <span className="font-medium text-foreground">
                                      {inspection.location.latitude.toFixed(6)}, {inspection.location.longitude.toFixed(6)}
                                    </span>
                                    {inspection.location.address && (
                                      <span className="block text-xs text-muted-foreground mt-1">
                                        {inspection.location.address.name && `${inspection.location.address.name}, `}
                                        {inspection.location.address.street && `${inspection.location.address.street}, `}
                                        {inspection.location.address.city}
                                      </span>
                                    )}
                                  </p>
                                )}
                              </div>
                              {inspection.notes && (
                                <p className="text-sm bg-muted p-2 rounded mt-2">Notes: {inspection.notes}</p>
                              )}
                            </div>
                            <div className="flex gap-2 ml-4">
                              <Button variant="outline" size="sm" onClick={() => setSelectedInspection(inspection)}>
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button size="sm" onClick={() => handleOpenReview(inspection)}>
                                Review
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="form" className="mt-8">
            <InspectionForm onSave={handleSaveInspection} onSelect={handleSelectInspection} />
          </TabsContent>



          <TabsContent value="history" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>All Inspections</CardTitle>
                <CardDescription>
                  View all inspections from all verificators ({inspections.length} total)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {inspections.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No inspections yet</p>
                ) : (
                  <div className="space-y-4">
                    {inspections.map((inspection) => (
                      <Card key={inspection.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <input
                                  type="checkbox"
                                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                  checked={documentSelection.some((i) => i.id === inspection.id)}
                                  onChange={(e) => {
                                    e.stopPropagation()
                                    toggleDocumentSelection(inspection)
                                  }}
                                />
                                <h3 className="font-semibold">{inspection.shipperName}</h3>
                                {getStatusBadge(inspection.status)}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {inspection.commodityType} | By: {inspection.createdBy} |{" "}
                                {new Date(inspection.createdAt).toLocaleString("id-ID")}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => setSelectedInspection(inspection)}>
                                View
                              </Button>
                              {inspection.status !== "approved" && (
                                <Button size="sm" variant="secondary" onClick={() => handleOpenReview(inspection)}>
                                  Review
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="mt-8">
            <UserManagement />
          </TabsContent>
        </Tabs>

        <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Review Inspection</DialogTitle>
              <DialogDescription>
                Review the inspection from {reviewingInspection?.createdBy} and provide feedback
              </DialogDescription>
            </DialogHeader>

            {reviewingInspection && (
              <div className="space-y-4">
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">{reviewingInspection.shipperName}</h4>
                  <div className="text-sm space-y-1 text-muted-foreground">
                    <p>Commodity: {reviewingInspection.commodityType}</p>
                    <p>Date: {new Date(reviewingInspection.createdAt).toLocaleString("id-ID")}</p>
                    {reviewingInspection.notes && <p>Notes: {reviewingInspection.notes}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Admin Notes / Feedback</label>
                  <Textarea
                    placeholder="Add notes or feedback for the officer..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Required if requesting correction</p>
                </div>
              </div>
            )}

            <DialogFooter className="flex gap-2 sm:gap-0">
              <Button variant="destructive" onClick={handleRequestCorrection} disabled={!adminNotes.trim()}>
                <AlertCircle className="h-4 w-4 mr-2" />
                Request Correction
              </Button>
              <Button onClick={handleApprove} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog open={showDocumentPreview} onOpenChange={setShowDocumentPreview}>
          <DialogContent className="sm:max-w-[908px] max-w-[908px] w-full max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Document Preview ({documentSelection.length} items)</DialogTitle>
              <DialogDescription>
                Review and print the verification document for the selected inspections.
              </DialogDescription>
            </DialogHeader>
            <VerificationDocument inspections={documentSelection} />
          </DialogContent>
        </Dialog>

        {documentSelection.length > 0 && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-foreground text-background px-6 py-3 rounded-full shadow-lg flex items-center gap-4 z-50 animate-in slide-in-from-bottom-4">
            <span className="font-medium">{documentSelection.length} inspections selected</span>
            <div className="h-4 w-px bg-background/20" />
            <button
              onClick={clearDocumentSelection}
              className="hover:text-primary-foreground/80 text-sm font-medium transition-colors"
            >
              Clear
            </button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowDocumentPreview(true)}
              className="ml-2"
            >
              <FileText className="h-4 w-4 mr-2" />
              View Document
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
