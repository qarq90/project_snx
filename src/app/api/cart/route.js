import {ApiError, requireUser, route} from "@/lib/api"
import {sql} from "@/lib/db"
import {getGarment, getUnitPrice} from "@/lib/garments"
import {cartAddSchema} from "@/lib/schemas"

// Adds a saved design. The price is worked out here, never taken from the client.
export const POST = route(async (request) => {
	const {email} = await requireUser()
	const {modelId} = cartAddSchema.parse(await request.json())
	const [model] = await sql`
		SELECT name, snapshot, "modelType", jsonb_array_length("decalsData")::int AS decals
		FROM models WHERE id = ${modelId} AND email = ${email}`
	if (!model || !getGarment(model.modelType)) throw new ApiError(404, "Save your design before adding it to the cart.")

	const unitPrice = getUnitPrice(model.modelType, model.decals)
	const updated = await sql`
		UPDATE cart SET quantity = quantity + 1, price = ${unitPrice}::numeric * (quantity + 1), img = ${model.snapshot}, "updatedAt" = now()
		WHERE email = ${email} AND name = ${model.name} AND type = ${model.modelType} AND quantity < 99
		RETURNING id`
	if (!updated.length) {
		await sql`
			INSERT INTO cart (email, name, img, type, price, quantity)
			VALUES (${email}, ${model.name}, ${model.snapshot}, ${model.modelType}, ${unitPrice}, 1)`
	}
})
