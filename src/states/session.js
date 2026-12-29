import {create} from "zustand"
import {request} from "@/lib/request"

// status: "loading" | "ready". `user` is null when signed out.
const useSession = create((set) => ({
	user: null,
	status: "loading",
	setUser: (user) => set({user, status: "ready"}),
	load: async () => {
		const data = await request("/api/profile").catch(() => null)
		set({user: data?.user ?? null, status: "ready"})
	},
}))

export default useSession
