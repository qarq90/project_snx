import {NextResponse} from "next/server"
import {readSession, SESSION_COOKIE} from "@/lib/session-token"

// Sends signed-out visitors to sign in. The API and pages check the session again themselves.
export async function middleware(request) {
	const userId = await readSession(request.cookies.get(SESSION_COOKIE)?.value)
	if (userId) return NextResponse.next()
	const url = new URL("/auth", request.url)
	url.searchParams.set("next", request.nextUrl.pathname)
	return NextResponse.redirect(url)
}

export const config = {matcher: ["/cart", "/create/recent/:path*"]}
