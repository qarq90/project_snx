import {Flame, House, MessageCircle, Shirt, ShoppingBag} from "lucide-react"

export const NAV_LINKS = [
	{title: "Home", path: "/", icon: House, tour: "nav-home"},
	{title: "Create", path: "/create", icon: Shirt, tour: "nav-create"},
	{title: "Trending", path: "/trending", icon: Flame, tour: "nav-trending"},
	{title: "Cart", path: "/cart", icon: ShoppingBag, tour: "nav-cart"},
	{title: "Contact", path: "/contact", icon: MessageCircle, tour: "nav-contact"},
]

export const isActivePath = (pathname, path) => (path === "/" ? pathname === "/" : pathname.startsWith(path))
