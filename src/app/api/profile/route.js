import {requireUser, route} from "@/lib/api"
import {endSession, getCurrentUser} from "@/lib/auth"
import {sql, transaction} from "@/lib/db"
import {profileSchema} from "@/lib/schemas"

export const dynamic = "force-dynamic"

export const GET = route(async () => ({user: await getCurrentUser()}))

export const PATCH = route(async (request) => {
	const {id} = await requireUser()
	const {username, phone} = profileSchema.parse(await request.json())
	const [user] = await sql`
		UPDATE users SET username = ${username}, phone = ${phone}
		WHERE id = ${id} RETURNING id, username, email, phone`
	return {user}
})

// Designs and cart rows are keyed by email, so they go too: otherwise the next
// person to sign up with that address would inherit them.
export const DELETE = route(async () => {
	const {id, email} = await requireUser()
	await transaction([
		sql`DELETE FROM cart WHERE email = ${email}`,
		sql`DELETE FROM models WHERE email = ${email}`,
		sql`DELETE FROM users WHERE id = ${id}`,
	])
	await endSession()
})
