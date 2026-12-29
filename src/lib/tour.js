const step = (id, title, description) => ({element: `[data-tour="${id}"]`, popover: {title, description}})

const NAV_STEPS = [
	step("nav-home", "Home", "Try colors on a live model and see how SnX works."),
	step("nav-create", "Create", "Start a new design or open one you saved."),
	step("nav-trending", "Trending", "See what other people have been making."),
	step("nav-cart", "Cart", "Review the designs you want to order."),
	step("nav-contact", "Contact", "Read the FAQ, get in touch or send feedback."),
	step("theme", "Appearance", "Switch between light and dark."),
	step("account", "Account", "Sign in, edit your details or sign out."),
]

const CREATE_STEPS = [
	step("garments", "Start a design", "Pick a shirt, shoes, pants or a cap to open the studio."),
	step("recents", "Your designs", "Everything you save shows up here, newest first."),
]

const STUDIO_STEPS = [
	step("stage", "Your model", "Drag to turn it, or use the arrow keys for quarter turns."),
	step("tab-style", "Style", "Set the garment color and size."),
	step("tab-graphics", "Graphics", "Add images, text or AI pictures, then click the model to place them."),
	step("tab-scene", "Scene", "Change the background, lighting and motion."),
	step("more", "More options", "Export a PNG or 3D file, rename the design or start over."),
	step("save", "Save", "Keep the design in your account."),
	step("add-to-cart", "Add to cart", "Saves your changes first, then adds the design."),
]

const getSteps = (pathname) => {
	if (/^\/create\/(new|recent)\//.test(pathname)) return STUDIO_STEPS
	return pathname === "/create" ? CREATE_STEPS : NAV_STEPS
}

// driver.js is only downloaded when someone asks for the tour.
export async function startTour(pathname) {
	const [{driver}] = await Promise.all([import("driver.js"), import("driver.js/dist/driver.css")])
	// The desktop and mobile navigation share tour ids, so target whichever one is on screen.
	const steps = getSteps(pathname)
		.map((item) => ({
			...item,
			element: [...document.querySelectorAll(item.element)].find((node) => node.offsetParent || node.getClientRects().length),
		}))
		.filter((item) => item.element)
	driver({showProgress: true, popoverClass: "tour", stagePadding: 6, stageRadius: 18, steps}).drive()
}
