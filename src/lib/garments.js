// Single source of truth for everything the studio can customise.
export const GARMENTS = {
	shirt: {
		slug: "shirt",
		name: "Shirt",
		plural: "Shirts",
		price: 10,
		url: "/models/shirt/tshirt.glb",
		scale: 1,
		image: "/images/garments/shirt.webp",
	},
	shoes: {
		slug: "shoes",
		name: "Shoes",
		plural: "Shoes",
		price: 20,
		url: "/models/shoe/shoe.glb",
		scale: 0.3,
		image: "/images/garments/shoes.webp",
	},
	pant: {
		slug: "pant",
		name: "Pants",
		plural: "Pants",
		price: 15,
		url: "/models/pant/pant.glb",
		scale: 0.00115,
		image: "/images/garments/pant.webp",
	},
	cap: {
		slug: "cap",
		name: "Cap",
		plural: "Caps",
		price: 5,
		url: "/models/cap/cap.glb",
		scale: 0.95,
		image: "/images/garments/cap.webp",
	},
}

export const GARMENT_LIST = Object.values(GARMENTS)
export const GARMENT_SLUGS = Object.keys(GARMENTS)
export const getGarment = (slug) => (Object.hasOwn(GARMENTS, slug) ? GARMENTS[slug] : null)

export const DECAL_PRICE = 0.5
export const getUnitPrice = (slug, decalCount) => GARMENTS[slug].price + DECAL_PRICE * decalCount

export const SIZES = [
	{id: "size_S", label: "S", name: "Small", scale: 0.95},
	{id: "size_M", label: "M", name: "Medium", scale: 1},
	{id: "size_L", label: "L", name: "Large", scale: 1.05},
	{id: "size_XL", label: "XL", name: "Extra large", scale: 1.1},
]

const currency = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"})
export const formatPrice = (value) => currency.format(value)
