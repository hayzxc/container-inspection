"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PhotoUpload } from "./photo-upload"
import { LocationTracker } from "./location-tracker"
import { MapPin, Camera, TreePine } from "lucide-react"
import type { InspectionData, LocationData } from "@/types/inspection"

interface InspectionFormProps {
  onSave: (data: InspectionData) => void
  onSelect: (data: InspectionData) => void
}

export function InspectionForm({ onSave, onSelect }: InspectionFormProps) {
  const [formData, setFormData] = useState<InspectionData>({
    shipperName: "",
    commodityType: "",
    containerNumber: "",
    notes: "",
    location: null,
    photos: {
      shipper: null,
      containerNumber: null,
      commodity: null,
      ispm: null,
      stacking: null,
      moisture: null,
    },
    stackingDescription: "",
    moistureDescription: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handlePhotoCapture = (photoType: string, photo: string | null) => {
    setFormData((prev) => ({
      ...prev,
      photos: { ...prev.photos, [photoType]: photo },
    }))
  }

  const handleLocationUpdate = (location: LocationData) => {
    setFormData((prev) => ({ ...prev, location }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const inspection: InspectionData = {
      ...formData,
      timestamp: new Date().toLocaleString("id-ID"),
      date: new Date().toLocaleDateString("id-ID"),
      time: new Date().toLocaleTimeString("id-ID"),
    }

    try {
      onSave(inspection)
      onSelect(inspection)

      setFormData({
        shipperName: "",
        commodityType: "",
        containerNumber: "",
        notes: "",
        location: null,
        photos: {
          shipper: null,
          containerNumber: null,
          commodity: null,
          ispm: null,
          stacking: null,
          moisture: null,
        },
        stackingDescription: "",
        moistureDescription: "",
      })
    } catch (error) {
      console.error("Error saving inspection:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const isWoodCommodity = formData.commodityType === "kayu"

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Inspection Details</CardTitle>
          <CardDescription>Fill in the container and shipper information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="shipperName">Nama Shipper</Label>
                <Input
                  id="shipperName"
                  name="shipperName"
                  placeholder="Masukkan nama shipper"
                  value={formData.shipperName}
                  onChange={handleInputChange}
                  required
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="containerNumber">Nomor Container</Label>
                <Input
                  id="containerNumber"
                  name="containerNumber"
                  placeholder="Contoh: ABCD1234567"
                  value={formData.containerNumber}
                  onChange={handleInputChange}
                  required
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="commodityType">Jenis Komoditi</Label>
                <Select
                  value={formData.commodityType}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, commodityType: value }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Pilih komoditi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kayu">Kayu</SelectItem>
                    <SelectItem value="furniture">Furniture</SelectItem>
                    <SelectItem value="elektronik">Elektronik</SelectItem>
                    <SelectItem value="tekstil">Tekstil</SelectItem>
                    <SelectItem value="lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Catatan Tambahan</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Tambahkan catatan atau observasi khusus"
                value={formData.notes}
                onChange={handleInputChange}
                className="mt-2 min-h-24"
              />
            </div>

            <div className="pt-4 border-t border-border">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Camera className="w-5 h-5" />
                Foto Documentation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <PhotoUpload
                  label="Foto Packing"
                  photoType="shipper"
                  photo={formData.photos.shipper}
                  onCapture={handlePhotoCapture}
                />
                <PhotoUpload
                  label="Foto No Container"
                  photoType="containerNumber"
                  photo={formData.photos.containerNumber}
                  onCapture={handlePhotoCapture}
                />
                <PhotoUpload
                  label="Foto Komoditi"
                  photoType="commodity"
                  photo={formData.photos.commodity}
                  onCapture={handlePhotoCapture}
                />
                <PhotoUpload
                  label="Foto ISPM"
                  photoType="ispm"
                  photo={formData.photos.ispm}
                  onCapture={handlePhotoCapture}
                />
              </div>
            </div>

            {isWoodCommodity && (
              <div className="pt-4 border-t border-border">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <TreePine className="w-5 h-5" />
                  Dokumentasi Khusus Kayu
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <PhotoUpload
                      label="Foto Stacking"
                      photoType="stacking"
                      photo={formData.photos.stacking}
                      onCapture={handlePhotoCapture}
                    />
                    <div>
                      <Label htmlFor="stackingDescription">Deskripsi Stacking</Label>
                      <Textarea
                        id="stackingDescription"
                        name="stackingDescription"
                        placeholder="Deskripsikan kondisi stacking kayu..."
                        value={formData.stackingDescription}
                        onChange={handleInputChange}
                        className="mt-2 min-h-20"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <PhotoUpload
                      label="Foto Moisture"
                      photoType="moisture"
                      photo={formData.photos.moisture}
                      onCapture={handlePhotoCapture}
                    />
                    <div>
                      <Label htmlFor="moistureDescription">Deskripsi Moisture</Label>
                      <Textarea
                        id="moistureDescription"
                        name="moistureDescription"
                        placeholder="Deskripsikan kondisi moisture kayu..."
                        value={formData.moistureDescription}
                        onChange={handleInputChange}
                        className="mt-2 min-h-20"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-border">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Lokasi & Waktu
              </h3>
              <LocationTracker onLocationUpdate={handleLocationUpdate} location={formData.location} />
            </div>

            <div className="flex gap-3 pt-4 border-t border-border">
              <Button type="submit" disabled={isSubmitting} className="flex-1">
                {isSubmitting ? "Menyimpan..." : "Simpan & Buat Dokumen"}
              </Button>
              <Button type="reset" variant="outline" className="flex-1 bg-transparent">
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
