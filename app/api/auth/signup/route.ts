import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { email, password, name, role } = body

        if (!email || !password || !name || !role) {
            return new NextResponse("Missing required fields", { status: 400 })
        }

        const existingUser = await db.user.findUnique({
            where: {
                email,
            },
        })

        if (existingUser) {
            return new NextResponse("Email already registered", { status: 409 })
        }

        const hashedPassword = await bcrypt.hash(password, 12)

        const user = await db.user.create({
            data: {
                email,
                name,
                password: hashedPassword,
                role,
            },
        })

        const { password: _, ...userWithoutPassword } = user

        return NextResponse.json(userWithoutPassword)
    } catch (error) {
        console.error("[SIGNUP_POST]", error)
        return new NextResponse("Internal Error", { status: 500 })
    }
}
