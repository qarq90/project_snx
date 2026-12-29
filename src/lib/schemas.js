import {z} from "zod"
import {GARMENT_SLUGS, SIZES} from "@/lib/garments"

const text = (label, max) =>
	z.string({required_error: `${label} is required`}).trim().min(1, `${label} is required`).max(max, `${label} is too long`)

const email = text("Email", 254).toLowerCase().email("Enter a valid email address")
const username = text("Name", 60)
const phone = z.string({required_error: "Phone number is required"}).trim().regex(/^\d{10}$/, "Enter a 10-digit phone number")
const hexColor = z.string().regex(/^#([\da-f]{3}|[\da-f]{6})$/i, "Invalid color")
const imageData = (label, max) =>
	z.string().regex(/^data:image\/(png|jpeg|webp);base64,/, `${label} must be an image`).max(max, `${label} is too large`)
const vector = z.object({x: z.number().finite(), y: z.number().finite(), z: z.number().finite()})

export const loginSchema = z.object({email, password: z.string().min(1, "Password is required").max(200)})

export const signupSchema = z.object({
	username,
	email,
	phone,
	password: z.string().min(8, "Use at least 8 characters for your password").max(200, "Password is too long"),
})

export const profileSchema = z.object({username, phone})

export const feedbackSchema = z.object({
	firstName: text("First name", 60),
	lastName: text("Last name", 60),
	email,
	feedback: text("Feedback", 4000),
})

export const decalSchema = z.object({
	key: z.coerce.string().max(64),
	position: vector,
	normal: vector,
	texture: imageData("Decal", 1_500_000),
	textureName: z.string().max(200).nullish(),
	size: z.number().positive().max(5),
})

export const modelSchema = z.object({
	id: z.coerce.string().max(64).nullish(),
	name: text("Design name", 60),
	desc: z.string().trim().max(300, "Description is too long").default(""),
	modelType: z.enum(GARMENT_SLUGS),
	modelColor: hexColor,
	backgroundColor: hexColor,
	sizeType: z.enum(SIZES.map((size) => size.id)),
	snapshot: imageData("Snapshot", 1_500_000),
	decalsData: z.array(decalSchema).max(20, "A design can have up to 20 decals"),
})

export const cartAddSchema = z.object({modelId: z.coerce.string().min(1).max(64)})
export const cartUpdateSchema = z.object({quantity: z.number().int().min(1).max(99)})
export const promptSchema = z.object({prompt: text("Prompt", 500)})
