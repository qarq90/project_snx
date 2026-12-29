import {ApiError, requireUser, route} from "@/lib/api"
import {promptSchema} from "@/lib/schemas"

// Proxies the image API so its key stays on the server.
export const POST = route(async (request) => {
	await requireUser()
	const {prompt} = promptSchema.parse(await request.json())
	if (!process.env.WIZMODEL_API_KEY) throw new ApiError(503, "AI images aren't set up on this server yet.")

	const response = await fetch("https://api.wizmodel.com/sdapi/v1/txt2img", {
		method: "POST",
		headers: {"Content-Type": "application/json", Authorization: `Bearer ${process.env.WIZMODEL_API_KEY}`},
		body: JSON.stringify({prompt}),
		cache: "no-store",
		signal: AbortSignal.timeout(60_000),
	}).catch(() => null)
	const image = response?.ok ? (await response.json().catch(() => null))?.images?.[0] : null
	if (!image) throw new ApiError(502, "The image service didn't return a picture. Please try again.")
	return {image: `data:image/png;base64,${image}`}
})
