const loadImage = (src) =>
	new Promise((resolve, reject) => {
		const image = new Image()
		image.onload = () => resolve(image)
		image.onerror = () => reject(new Error("That file couldn't be read as an image. Try a PNG, JPG or WebP."))
		image.src = src
	})

// Shrinks an image so decals stay small enough to store. WebP keeps transparency.
export async function toDecalTexture(source, maxSize = 700) {
	const url = typeof source === "string" ? source : URL.createObjectURL(source)
	try {
		const image = await loadImage(url)
		const width = image.naturalWidth || maxSize
		const height = image.naturalHeight || maxSize
		const ratio = Math.min(1, maxSize / Math.max(width, height))
		const canvas = document.createElement("canvas")
		canvas.width = Math.max(1, Math.round(width * ratio))
		canvas.height = Math.max(1, Math.round(height * ratio))
		canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height)
		return canvas.toDataURL("image/webp", 0.9)
	} finally {
		if (url !== source) URL.revokeObjectURL(url)
	}
}

export const TEXT_FONTS = [
	{id: "sans", label: "Sans", family: "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"},
	{id: "serif", label: "Serif", family: "'New York', Georgia, 'Times New Roman', serif"},
	{id: "mono", label: "Mono", family: "ui-monospace, Consolas, Menlo, monospace"},
]

// Draws styled, multi-line text and returns it as an image.
export function textToImage({text, font, bold, italic, underline, strike, align, color, fill}) {
	const size = 120
	const lineHeight = size * 1.2
	const padding = fill ? 48 : 16
	const lines = text.replace(/\s+$/, "").split("\n")
	const canvas = document.createElement("canvas")
	const context = canvas.getContext("2d")
	const style = `${italic ? "italic " : ""}${bold ? "700" : "400"} ${size}px ${TEXT_FONTS.find(({id}) => id === font).family}`

	context.font = style
	const widths = lines.map((line) => context.measureText(line).width)
	const textWidth = Math.max(1, ...widths)
	canvas.width = Math.ceil(textWidth + padding * 2)
	canvas.height = Math.ceil(lines.length * lineHeight + padding * 2)

	if (fill) {
		context.fillStyle = fill
		context.beginPath()
		context.roundRect(0, 0, canvas.width, canvas.height, 36)
		context.fill()
	}
	context.font = style // resizing a canvas clears its state
	context.fillStyle = color
	context.textBaseline = "middle"
	lines.forEach((line, index) => {
		const free = textWidth - widths[index]
		const x = padding + (align === "center" ? free / 2 : align === "right" ? free : 0)
		const y = padding + lineHeight * (index + 0.5)
		context.fillText(line, x, y)
		if (underline) context.fillRect(x, y + size * 0.42, widths[index], size * 0.06)
		if (strike) context.fillRect(x, y - size * 0.02, widths[index], size * 0.06)
	})
	return canvas.toDataURL("image/png")
}

export function download(url, filename) {
	const link = document.createElement("a")
	link.href = url
	link.download = filename
	link.click()
}
