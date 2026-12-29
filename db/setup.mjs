// Creates the tables and indexes, then hashes any plaintext passwords left by older versions.
// Usage: npm run db:setup
import {readFile} from "node:fs/promises"
import {neon} from "@neondatabase/serverless"
import {hashPassword, isHashed} from "../src/lib/password.mjs"

if (!process.env.DATABASE_URL) {
	console.error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.")
	process.exit(1)
}

const sql = neon(process.env.DATABASE_URL)
const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8")
const statements = schema
	.replace(/--.*$/gm, "")
	.split(";")
	.map((statement) => statement.trim())
	.filter(Boolean)

for (const statement of statements) await sql.query(statement)
console.log("Schema is up to date.")

const users = await sql`SELECT id, password FROM users`
const legacy = users.filter((user) => !isHashed(user.password))
for (const user of legacy) {
	await sql`UPDATE users SET password = ${await hashPassword(user.password)} WHERE id = ${user.id}`
}
if (legacy.length) console.log(`Hashed ${legacy.length} plaintext password(s).`)
