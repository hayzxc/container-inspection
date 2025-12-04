import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        const inspection = await db.inspection.findUnique({
            where: { id },
        })

        if (!inspection) {
            return new NextResponse("Not Found", { status: 404 })
        }

        return NextResponse.json(inspection)
    } catch (error) {
        console.error("[INSPECTION_GET]", error)
        return new NextResponse("Internal Error", { status: 500 })
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        const body = await req.json()

        // We can update status, adminNotes, or other fields
        // Note: If updating photos, we need to map them back to DB fields.
        // For now, assuming we mostly update status/notes here.

        const updateData: any = { ...body }

        // Remove nested objects if they exist in body to avoid Prisma errors if not handled
        delete updateData.photos
        delete updateData.location
        delete updateData.id
        delete updateData.createdAt

        // If body has status/adminNotes, they are top level, so it's fine.

        const inspection = await db.inspection.update({
            where: { id },
            data: updateData,
        })

        return NextResponse.json(inspection)
    } catch (error) {
        console.error("[INSPECTION_UPDATE]", error)
        return new NextResponse("Internal Error", { status: 500 })
    }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        await db.inspection.delete({
            where: { id },
        })

        return new NextResponse(null, { status: 204 })
    } catch (error) {
        console.error("[INSPECTION_DELETE]", error)
        return new NextResponse("Internal Error", { status: 500 })
    }
}
