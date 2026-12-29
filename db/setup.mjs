// Creates the tables and indexes, upgrades tables made by older versions, and hashes
// any plaintext passwords they left. Runs as one transaction, so it all applies or none does.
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
const isTable = (statement) => /^CREATE TABLE/i.test(statement)

const columns = await sql`
	SELECT table_name, column_name, data_type FROM information_schema.columns
	WHERE table_schema = current_schema() AND table_name IN ('users', 'models', 'cart', 'reviews')`
const typeOf = (table, column) =>
	columns.find((row) => row.table_name === table && row.column_name === column)?.data_type

// Older versions used integer ids whose random default overflowed about half the time.
// Rows are linked by email, never by id, so giving them new ids is safe.
const upgrades = []
for (const table of ["users", "models", "cart", "reviews"]) {
	const idType = typeOf(table, "id")
	if (!idType) continue
	if (idType !== "uuid") {
		upgrades.push(
			`ALTER TABLE ${table} ALTER COLUMN id DROP DEFAULT`,
			`ALTER TABLE ${table} ALTER COLUMN id TYPE uuid USING gen_random_uuid()`,
			`ALTER TABLE ${table} ALTER COLUMN id SET DEFAULT gen_random_uuid()`,
		)
	}
	for (const column of table === "users" ? ["createdAt"] : ["createdAt", "updatedAt"]) {
		const type = typeOf(table, column)
		if (!type) upgrades.push(`ALTER TABLE ${table} ADD COLUMN "${column}" timestamptz NOT NULL DEFAULT now()`)
		else if (type !== "timestamp with time zone")
			upgrades.push(`ALTER TABLE ${table} ALTER COLUMN "${column}" TYPE timestamptz USING "${column}" AT TIME ZONE 'UTC'`)
	}
}
if (typeOf("cart", "price") === "double precision") {
	upgrades.push("ALTER TABLE cart ALTER COLUMN price TYPE numeric(10, 2) USING round(price::numeric, 2)")
}

const users = typeOf("users", "id") ? await sql`SELECT email, password FROM users` : []
const legacy = users.filter((user) => user.password && !isHashed(user.password))
const hashes = await Promise.all(legacy.map((user) => hashPassword(user.password)))

await sql.transaction([
	...statements.filter(isTable).map((statement) => sql.query(statement)),
	...upgrades.map((statement) => sql.query(statement)),
	...statements.filter((statement) => !isTable(statement)).map((statement) => sql.query(statement)),
	...legacy.map((user, i) => sql`
		UPDATE users SET password = ${hashes[i]} WHERE email = ${user.email} AND password = ${user.password}`),
])

if (upgrades.length) console.log("Upgraded tables from an older version.")
console.log("Schema is up to date.")
if (legacy.length) console.log(`Hashed ${legacy.length} plaintext password(s).`)
