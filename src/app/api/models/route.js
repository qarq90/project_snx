import {ApiError, requireUser, route} from "@/lib/api"
import {isUniqueViolation, sql} from "@/lib/db"
import {SIZES} from "@/lib/garments"
import {modelSchema} from "@/lib/schemas"

// Creates a design, or updates it when an id is given.
export const POST = route(async (request) => {
	const {email} = await requireUser()
	const model = modelSchema.parse(await request.json())
	const decals = JSON.stringify(model.decalsData)
	const {scale} = SIZES.find((size) => size.id === model.sizeType)

	try {
		const [saved] = model.id
			? await sql`
				UPDATE models SET
					name = ${model.name}, "desc" = ${model.desc}, scale = ${scale}, snapshot = ${model.snapshot},
					"sizeType" = ${model.sizeType}, "decalsData" = ${decals}::jsonb, "modelColor" = ${model.modelColor},
					"backgroundColor" = ${model.backgroundColor}, "updatedAt" = now()
				WHERE id = ${model.id} AND email = ${email} AND "modelType" = ${model.modelType}
				RETURNING id, name, "desc"`
			: await sql`
				INSERT INTO models (email, name, "desc", scale, snapshot, "sizeType", "modelType", "decalsData", "modelColor", "backgroundColor")
				VALUES (${email}, ${model.name}, ${model.desc}, ${scale}, ${model.snapshot}, ${model.sizeType},
					${model.modelType}, ${decals}::jsonb, ${model.modelColor}, ${model.backgroundColor})
				RETURNING id, name, "desc"`
		if (!saved) throw new ApiError(404, "This design no longer exists.")
		return {model: saved}
	} catch (error) {
		if (isUniqueViolation(error)) throw new ApiError(409, "You already have a design with this name.")
		throw error
	}
})
