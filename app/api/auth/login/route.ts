import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { email, password } = body

        if (!email || !password) {
            return new NextResponse("Missing credentials", { status: 400 })
        }

        const user = await db.user.findUnique({
            where: {
                email,
            },
        })

        if (!user) {
            return new NextResponse("Invalid credentials", { status: 401 })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return new NextResponse("Invalid credentials", { status: 401 })
        }

        // Return user info without password
        // In a real app, you would set a session cookie or JWT here
        const { password: _, ...userWithoutPassword } = user

        return NextResponse.json(userWithoutPassword)
    } catch (error) {
        console.error("[LOGIN_POST]", error)
        return new NextResponse("Internal Error", { status: 500 })
    }
}
