import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
    try {
        const inspections = await db.inspection.findMany({
            orderBy: {
                createdAt: "desc",
            },
        })

        return NextResponse.json(inspections)
    } catch (error) {
        console.error("[INSPECTIONS_GET]", error)
        return new NextResponse("Internal Error", { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const {
            shipperName,
            commodityType,
            containerNumber,
            photos,
            location,
            notes,
            stackingDescription,
            moistureDescription,
            createdBy,
        } = body

        const inspection = await db.inspection.create({
            data: {
                shipperName,
                commodityType,
                containerNumber, // Save to the new column
                notes,
                stackingDescription,
                moistureDescription,
                status: "pending",
                createdBy: createdBy || "Unknown User",
                location: location || {},
                photos: {
                    ...photos,
                    // We don't need to force containerNumber into photos anymore if we have a column,
                    // but keeping it in photos as image is fine.
                    // If the frontend sends the image in photos.containerNumber, it will be saved there.
                }
            },
        })

        return NextResponse.json(inspection)
    } catch (error) {
        console.error("[INSPECTIONS_POST]", error)
        return new NextResponse("Internal Error", { status: 500 })
    }
}
