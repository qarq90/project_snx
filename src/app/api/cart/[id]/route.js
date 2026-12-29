import {ApiError, requireUser, route} from "@/lib/api"
import {sql} from "@/lib/db"
import {cartUpdateSchema} from "@/lib/schemas"

// "price" holds the line total, so it scales with the quantity.
export const PATCH = route(async (request, {params}) => {
	const {id} = await params
	const {email} = await requireUser()
	const {quantity} = cartUpdateSchema.parse(await request.json())
	const [item] = await sql`
		UPDATE cart SET
			price = round(price::numeric / quantity * ${quantity}::int, 2), quantity = ${quantity}::int, "updatedAt" = now()
		WHERE id = ${id} AND email = ${email}
		RETURNING id, price::float8 AS price, quantity::int AS quantity`
	if (!item) throw new ApiError(404, "This item is no longer in your cart.")
	return {item}
})

export const DELETE = route(async (request, {params}) => {
	const {id} = await params
	const {email} = await requireUser()
	await sql`DELETE FROM cart WHERE id = ${id} AND email = ${email}`
})
