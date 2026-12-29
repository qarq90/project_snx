import {jwtVerify, SignJWT} from "jose"

export const SESSION_COOKIE = "session"
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30

function getSecret() {
	const secret = process.env.SESSION_SECRET
	if (!secret || secret.length < 32) {
		throw new Error("SESSION_SECRET must be set to at least 32 characters. See .env.example.")
	}
	return new TextEncoder().encode(secret)
}

export const signSession = (userId) =>
	new SignJWT({})
		.setProtectedHeader({alg: "HS256"})
		.setSubject(String(userId))
		.setIssuedAt()
		.setExpirationTime(`${SESSION_MAX_AGE}s`)
		.sign(getSecret())

export async function readSession(token) {
	if (!token) return null
	const secret = getSecret()
	try {
		const {payload} = await jwtVerify(token, secret, {algorithms: ["HS256"]})
		return payload.sub ?? null
	} catch {
		return null
	}
}
