import {ApiError, route} from "@/lib/api"
import {startSession} from "@/lib/auth"
import {isUniqueViolation, sql} from "@/lib/db"
import {hashPassword} from "@/lib/password.mjs"
import {signupSchema} from "@/lib/schemas"

export const POST = route(async (request) => {
	const {email, password, username, phone} = signupSchema.parse(await request.json())
	const hash = await hashPassword(password)
	try {
		const [user] = await sql`
			INSERT INTO users (email, password, username, phone)
			VALUES (${email}, ${hash}, ${username}, ${phone})
			RETURNING id, username, email, phone`
		await startSession(user.id)
		return {user}
	} catch (error) {
		if (isUniqueViolation(error)) throw new ApiError(409, "An account with this email already exists.")
		throw error
	}
})
