"use client"
// Force rebuild

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Printer } from "lucide-react"
import { useRef } from "react"
import type { Inspection } from "@/types/inspection"

export function VerificationDocument({ inspections }: { inspections: Inspection[] }) {
  const documentRef = useRef<HTMLDivElement>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const handlePrintPDF = async () => {
    if (!documentRef.current) return

    setIsGenerating(true)
    try {
      const html2pdf = (await import("html2pdf.js")).default
      const element = documentRef.current
      const dateStr = new Date().toISOString().split('T')[0]
      const opt = {
        margin: 5,
        filename: `Dokumen-Verifikasi-Bulk-${dateStr}.pdf`,
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: "landscape" as const, unit: "mm", format: "a4" },
      }
      html2pdf().set(opt).from(element).save()
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Gagal membuat PDF")
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePrint = () => {
    if (!documentRef.current) return
    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Print Inspection</title>
            <style>
              body { font-family: sans-serif; margin: 20px; }
              table { width: 100%; border-collapse: collapse; font-size: 14px; }
              th, td { border: 1px solid #ccc; padding: 8px; text-align: left; vertical-align: top; }
              img { max-width: 100%; height: auto; max-height: 100px; object-fit: cover; display: block; margin-top: 4px; }
              .text-center { text-align: center; }
              .font-bold { font-weight: bold; }
              .font-semibold { font-weight: 600; }
              .text-sm { font-size: 0.875rem; }
              .text-xs { font-size: 0.75rem; }
              .mb-1 { margin-bottom: 4px; }
              .mb-2 { margin-bottom: 8px; }
              .text-gray-600 { color: #4b5563; }
              .text-gray-500 { color: #6b7280; }
              .text-gray-400 { color: #9ca3af; }
              .text-blue-600 { color: #2563eb; }
              .italic { font-style: italic; }
              .border-t { border-top: 1px solid #e5e7eb; }
              .pt-2 { padding-top: 0.5rem; }
              h1 { font-size: 1.25rem; margin-bottom: 1rem; }
            </style>
          </head>
          <body>
            ${documentRef.current.innerHTML}
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 justify-end">
        <Button onClick={handlePrint} variant="outline">
          <Printer className="w-4 h-4 mr-2" />
          Cetak
        </Button>
        <Button onClick={handlePrintPDF} disabled={isGenerating}>
          <Download className="w-4 h-4 mr-2" />
          {isGenerating ? "Membuat PDF..." : "Unduh PDF"}
        </Button>
      </div>

      <div className="overflow-auto">
        <Card ref={documentRef} className="bg-white text-black p-4 w-full">
          <div className="space-y-4">
            <div className="border-b-2 border-gray-300 pb-2">
              <h1 className="text-xl font-bold text-center">Dokumen Verifikasi Container</h1>
            </div>

            <table className="w-full text-sm border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 p-2 text-left w-[20%]">Shipper & Commodity</th>
                  <th className="border border-gray-300 p-2 text-left w-[15%]">No. Container</th>
                  <th className="border border-gray-300 p-2 text-center w-[15%]">Commodity Photo</th>
                  <th className="border border-gray-300 p-2 text-center w-[15%]">Packing Photo</th>
                  <th className="border border-gray-300 p-2 text-center w-[15%]">ISPM Photo</th>
                  <th className="border border-gray-300 p-2 text-left w-[20%]">Description</th>
                  <th className="border border-gray-300 p-2 text-left w-[15%]">Location</th>
                </tr>
              </thead>
              <tbody>
                {inspections.map((inspection, index) => (
                  <tr key={inspection.id || index}>
                    <td className="border border-gray-300 p-2 align-top">
                      <div className="font-bold mb-1">{inspection.shipperName}</div>
                      <div className="text-sm text-gray-600 mb-2">
                        <span className="font-semibold">Commodity:</span> {inspection.commodityType}
                      </div>
                    </td>
                    <td className="border border-gray-300 p-2 align-top">
                      <div className="font-semibold mb-1">{inspection.containerNumber || "-"}</div>
                      {inspection.photos?.containerNumber ? (
                        <img
                          src={inspection.photos.containerNumber}
                          alt="Container No"
                          className="w-full h-32 object-cover border border-gray-200"
                        />
                      ) : (
                        <span className="text-gray-400 italic text-xs">No Photo</span>
                      )}
                    </td>
                    <td className="border border-gray-300 p-2 align-top text-center">
                      {inspection.photos?.commodity ? (
                        <img
                          src={inspection.photos.commodity}
                          alt="Commodity"
                          className="w-full h-32 object-cover border border-gray-200"
                        />
                      ) : (
                        <span className="text-gray-400 italic">No Photo</span>
                      )}
                    </td>
                    <td className="border border-gray-300 p-2 align-top text-center">
                      {inspection.photos?.shipper ? (
                        <img
                          src={inspection.photos.shipper}
                          alt="Packing"
                          className="w-full h-32 object-cover border border-gray-200"
                        />
                      ) : (
                        <span className="text-gray-400 italic">No Photo</span>
                      )}
                    </td>
                    <td className="border border-gray-300 p-2 align-top text-center">
                      {inspection.photos?.ispm ? (
                        <img
                          src={inspection.photos.ispm}
                          alt="ISPM"
                          className="w-full h-32 object-cover border border-gray-200"
                        />
                      ) : (
                        <span className="text-gray-400 italic">No Photo</span>
                      )}
                    </td>
                    <td className="border border-gray-300 p-2 align-top">
                      <div className="space-y-2">
                        {inspection.notes && <p>{inspection.notes}</p>}
                        {inspection.stackingDescription && (
                          <p><span className="font-semibold">Stacking:</span> {inspection.stackingDescription}</p>
                        )}
                        {inspection.moistureDescription && (
                          <p><span className="font-semibold">Moisture:</span> {inspection.moistureDescription}</p>
                        )}
                      </div>
                    </td>
                    <td className="border border-gray-300 p-2 align-top">
                      {inspection.location && (
                        <div className="space-y-1">
                          <p>{inspection.location.latitude.toFixed(6)}, {inspection.location.longitude.toFixed(6)}</p>
                          {inspection.location.address && (
                            <div className="text-gray-600 mt-1">
                              {inspection.location.address.name && <p className="font-semibold">{inspection.location.address.name}</p>}
                              {inspection.location.address.street && <p>{inspection.location.address.street}</p>}
                              <p>
                                {inspection.location.address.city && `${inspection.location.address.city}, `}
                                {inspection.location.address.province} {inspection.location.address.postalCode}
                              </p>
                            </div>
                          )}
                          <a href={inspection.location.mapsLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">
                            Maps Link
                          </a>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="text-[10px] text-gray-500 border-t border-gray-300 pt-2 text-center">
              <p>Generated: {new Date().toLocaleString("id-ID")}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
