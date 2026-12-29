import "server-only"
import {cache} from "react"
import {cookies} from "next/headers"
import {sql} from "@/lib/db"
import {readSession, SESSION_COOKIE, SESSION_MAX_AGE, signSession} from "@/lib/session-token"

const cookieOptions = {
	httpOnly: true,
	sameSite: "lax",
	secure: process.env.NODE_ENV === "production",
	path: "/",
}

export async function startSession(userId) {
	const store = await cookies()
	store.set(SESSION_COOKIE, await signSession(userId), {...cookieOptions, maxAge: SESSION_MAX_AGE})
}

export async function endSession() {
	const store = await cookies()
	store.set(SESSION_COOKIE, "", {...cookieOptions, maxAge: 0})
}

// The signed-in user, or null. Never includes the password hash.
export const getCurrentUser = cache(async () => {
	const store = await cookies()
	const userId = await readSession(store.get(SESSION_COOKIE)?.value)
	if (!userId) return null
	const [user] = await sql`SELECT id, username, email, phone FROM users WHERE id = ${userId}`
	return user ?? null
})
