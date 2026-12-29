"use client"

import {useRouter} from "next/navigation"
import AuthForm from "@/components/auth/auth-form"

export default function AuthPanel({next}) {
	const router = useRouter()
	return (
		<AuthForm
			onSuccess={() => {
				router.replace(next)
				router.refresh()
			}}
		/>
	)
}
