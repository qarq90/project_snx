import {redirect} from "next/navigation"
import CartView from "@/components/cart/cart-view"
import {getCurrentUser} from "@/lib/auth"
import {getCart} from "@/lib/queries"

export const metadata = {title: "Cart"}

export default async function CartPage() {
	const user = await getCurrentUser()
	if (!user) redirect("/auth?next=/cart")
	return <CartView initialItems={await getCart(user.email)}/>
}
