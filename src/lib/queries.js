import "server-only"
import {sql} from "@/lib/db"

// Numeric columns are cast so they reach the client as numbers, not strings.
export const getCart = (email) => sql`
	SELECT id, name, img, type, price::float8 AS price, quantity::int AS quantity
	FROM cart WHERE email = ${email} ORDER BY "createdAt" DESC`

export const getRecentModels = (email) => sql`
	SELECT id, name, "desc", snapshot, "modelType", "updatedAt"
	FROM models WHERE email = ${email} ORDER BY "updatedAt" DESC LIMIT 8`

export const getModel = async (id, email) => {
	const [model] = await sql`
		SELECT id, name, "desc", "sizeType", "modelType", "modelColor", "backgroundColor", "decalsData"
		FROM models WHERE id = ${id} AND email = ${email}`
	return model ?? null
}

// Public: exposes the creator's username, never their email. Up to 12 designs per garment.
export const getTrendingModels = () => sql`
	SELECT id, name, "desc", snapshot, "modelType", username FROM (
		SELECT m.id, m.name, m."desc", m.snapshot, m."modelType", m."updatedAt", u.username,
			row_number() OVER (PARTITION BY m."modelType" ORDER BY m."updatedAt" DESC) AS rank
		FROM models m JOIN users u ON lower(u.email) = lower(m.email)
	) ranked WHERE rank <= 12 ORDER BY "updatedAt" DESC`
