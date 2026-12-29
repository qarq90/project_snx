import "server-only"
import {NextResponse} from "next/server"
import {ZodError} from "zod"
import {getCurrentUser} from "@/lib/auth"
import {isInvalidId} from "@/lib/db"

export class ApiError extends Error {
	constructor(status, message) {
		super(message)
		this.status = status
	}
}

// Wraps a route handler: known errors become clean JSON, unknown ones are logged and hidden.
export const route = (handler) => async (request, context) => {
	try {
		return NextResponse.json((await handler(request, context)) ?? {ok: true})
	} catch (error) {
		if (error instanceof ApiError) return NextResponse.json({message: error.message}, {status: error.status})
		if (error instanceof ZodError) return NextResponse.json({message: error.issues[0].message}, {status: 400})
		if (error instanceof SyntaxError) return NextResponse.json({message: "Invalid request body"}, {status: 400})
		if (isInvalidId(error)) return NextResponse.json({message: "Not found"}, {status: 404})
		console.error(`${request.method} ${request.nextUrl.pathname}`, error)
		return NextResponse.json({message: "Something went wrong. Please try again."}, {status: 500})
	}
}

export async function requireUser() {
	const user = await getCurrentUser()
	if (!user) throw new ApiError(401, "Please sign in to continue.")
	return user
}
