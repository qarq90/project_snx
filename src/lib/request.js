// Small fetch wrapper for our own API. Throws an Error with a readable message and a status.
export async function request(path, {method = "GET", body} = {}) {
	const response = await fetch(path, {
		method,
		headers: body ? {"Content-Type": "application/json"} : undefined,
		body: body ? JSON.stringify(body) : undefined,
	}).catch(() => null)

	const data = await response?.json().catch(() => null)
	if (!response?.ok) {
		const error = new Error(data?.message ?? "Couldn't reach the server. Check your connection and try again.")
		error.status = response?.status ?? 0
		throw error
	}
	return data
}
