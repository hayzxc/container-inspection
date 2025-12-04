"use client"

import { useState, useEffect } from "react"
import type { User } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LogOut, Clock, CheckCircle, AlertCircle } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { InspectionForm } from "@/components/inspection-form"
import { VerificationDocument } from "@/components/verification-document"
import type { Inspection, InspectionData } from "@/types/inspection"

export function VerificatorDashboard({ user }: { user: User }) {
  const [inspections, setInspections] = useState<Inspection[]>([])
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null)
  const [showDocumentPreview, setShowDocumentPreview] = useState(false)
  const { logout } = useAuth()
  const router = useRouter()

  const loadInspections = async () => {
    try {
      const res = await fetch("/api/inspections")
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      // Filter by current user
      const filtered = data.filter((inspection: Inspection) => inspection.createdBy === user.name)
      setInspections(filtered)
    } catch (error) {
      console.error("Failed to load inspections:", error)
    }
  }

  useEffect(() => {
    loadInspections()
    const interval = setInterval(loadInspections, 5000)
    return () => clearInterval(interval)
  }, [user.name])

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
        }),
      })

      if (!res.ok) throw new Error("Failed to save")

      const savedInspection: Inspection = await res.json()
      setInspections((prev) => [savedInspection, ...prev])
      alert("Inspection saved successfully!")
    } catch (error) {
      console.error("Error saving inspection:", error)
      alert("Gagal menyimpan data. Silakan coba lagi.")
    }
  }

  // Helper to handle selection from InspectionForm (which returns InspectionData)
  // Since InspectionForm calls onSelect after saving, we might want to find the saved inspection
  // or just cast it if we are only previewing.
  // However, InspectionForm calls onSelect with the data it just saved (which lacks ID).
  // But VerificatorDashboard expects Inspection (with ID) for selectedInspection.
  // We can temporarily cast it or handle it.
  // Actually, InspectionForm calls onSelect(inspection) where inspection is InspectionData.
  // But selectedInspection is Inspection | null.
  // We should probably update InspectionForm to not call onSelect, or VerificatorDashboard to handle it.
  // For now, let's assume we can't select it until it's saved and returned from API.
  // But InspectionForm calls onSelect immediately.
  // Let's modify handleSelect to accept InspectionData and cast it or ignore ID for preview.
  const handleSelectInspection = (data: InspectionData) => {
    // Create a temporary Inspection object for preview
    const tempInspection: Inspection = {
      ...data,
      id: 0, // Placeholder
      createdBy: user.name,
      createdAt: new Date().toISOString(),
      status: "pending"
    }
    setSelectedInspection(tempInspection)
  }

  const pendingCount = inspections.filter((i) => i.status === "pending").length
  const approvedCount = inspections.filter((i) => i.status === "approved").length
  const correctionCount = inspections.filter((i) => i.status === "needs_correction").length

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pending Review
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

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground sticky top-0 z-10 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Verificator Dashboard</h1>
            <p className="text-sm opacity-90">Container Inspection System</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-right">
              <p className="font-medium">{user.name}</p>
              <p className="opacity-75">Verificator Officer</p>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-yellow-600" />
                Pending Review
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-yellow-600">{pendingCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Waiting for admin review</p>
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
              <p className="text-xs text-muted-foreground mt-1">Verified by admin</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                Needs Correction
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-red-600">{correctionCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Requires your attention</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="form" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="form">New Inspection</TabsTrigger>
            <TabsTrigger value="history">My Inspections</TabsTrigger>
          </TabsList>

          <TabsContent value="form" className="mt-8">
            <InspectionForm onSave={handleSaveInspection} onSelect={handleSelectInspection} />
          </TabsContent>



          <TabsContent value="history" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>My Inspections</CardTitle>
                <CardDescription>Your submitted inspections and their review status</CardDescription>
              </CardHeader>
              <CardContent>
                {inspections.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No inspections yet</p>
                ) : (
                  <div className="space-y-4">
                    {inspections.map((inspection) => (
                      <Card
                        key={inspection.id}
                        className={`cursor-pointer hover:bg-muted/50 transition-colors ${inspection.status === "needs_correction" ? "border-red-300" : ""}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold">{inspection.shipperName}</h3>
                                {getStatusBadge(inspection.status)}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {inspection.commodityType} | {new Date(inspection.createdAt).toLocaleString("id-ID")}
                              </p>
                              {inspection.adminNotes && (
                                <div
                                  className={`mt-3 p-3 rounded-md ${inspection.status === "needs_correction" ? "bg-red-50 border border-red-200" : "bg-green-50 border border-green-200"}`}
                                >
                                  <p className="text-sm font-medium mb-1">
                                    {inspection.status === "needs_correction" ? "Admin Feedback:" : "Admin Notes:"}
                                  </p>
                                  <p className="text-sm">{inspection.adminNotes}</p>
                                </div>
                              )}
                            </div>
                            <Button variant="outline" size="sm" onClick={() => {
                              setSelectedInspection(inspection)
                              setShowDocumentPreview(true)
                            }}>
                              View Document
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={showDocumentPreview} onOpenChange={setShowDocumentPreview}>
          <DialogContent className="sm:max-w-[908px] max-w-[908px] w-full max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Document Preview</DialogTitle>
              <DialogDescription>
                Review and print the verification document.
              </DialogDescription>
            </DialogHeader>
            {selectedInspection && (
              <VerificationDocument inspections={[selectedInspection]} />
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
