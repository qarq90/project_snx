import "server-only"
import {neon} from "@neondatabase/serverless"

let client

function getClient() {
	if (!client) {
		if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. See .env.example.")
		// Queries go over fetch, which Next.js would otherwise cache and serve stale.
		client = neon(process.env.DATABASE_URL, {fetchOptions: {cache: "no-store"}})
	}
	return client
}

// One-shot queries over HTTP: no connection pool to manage in serverless functions.
export const sql = (strings, ...values) => getClient()(strings, ...values)
export const transaction = (queries) => getClient().transaction(queries)

export const isUniqueViolation = (error) => error?.code === "23505"
export const isInvalidId = (error) => error?.code === "22P02"
