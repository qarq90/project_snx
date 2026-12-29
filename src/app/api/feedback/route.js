import {route} from "@/lib/api"
import {sql} from "@/lib/db"
import {feedbackSchema} from "@/lib/schemas"

export const POST = route(async (request) => {
	const {firstName, lastName, email, feedback} = feedbackSchema.parse(await request.json())
	await sql`
		INSERT INTO reviews ("firstName", "lastName", email, feedback)
		VALUES (${firstName}, ${lastName}, ${email}, ${feedback})`
})
