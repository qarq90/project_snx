import {ApiError, route} from "@/lib/api"
import {startSession} from "@/lib/auth"
import {sql} from "@/lib/db"
import {verifyPassword} from "@/lib/password.mjs"
import {loginSchema} from "@/lib/schemas"

export const POST = route(async (request) => {
	const {email, password} = loginSchema.parse(await request.json())
	const [row] = await sql`SELECT id, username, email, phone, password FROM users WHERE lower(email) = ${email}`
	if (!row || !(await verifyPassword(password, row.password))) {
		throw new ApiError(401, "Incorrect email or password.")
	}
	await startSession(row.id)
	const {password: _hash, ...user} = row
	return {user}
})
