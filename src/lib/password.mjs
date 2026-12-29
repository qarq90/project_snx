import {randomBytes, scrypt, timingSafeEqual} from "node:crypto"
import {promisify} from "node:util"

const scryptAsync = promisify(scrypt)
const PREFIX = "scrypt"
const KEY_LENGTH = 64

export const isHashed = (value) => typeof value === "string" && value.startsWith(`${PREFIX}$`)

export async function hashPassword(password) {
	const salt = randomBytes(16)
	const key = await scryptAsync(password, salt, KEY_LENGTH)
	return [PREFIX, salt.toString("base64"), key.toString("base64")].join("$")
}

export async function verifyPassword(password, stored) {
	if (!isHashed(stored)) return false
	const [, salt, key] = stored.split("$")
	const expected = Buffer.from(key, "base64")
	const actual = await scryptAsync(password, Buffer.from(salt, "base64"), KEY_LENGTH)
	return expected.length === actual.length && timingSafeEqual(expected, actual)
}
