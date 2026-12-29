import {notFound, redirect} from "next/navigation"
import Studio from "@/components/studio/studio"
import {getCurrentUser} from "@/lib/auth"
import {isInvalidId} from "@/lib/db"
import {getGarment} from "@/lib/garments"
import {getModel} from "@/lib/queries"

export const metadata = {title: "Edit design"}

export default async function EditDesignPage({params}) {
	const {type, id} = await params
	const user = await getCurrentUser()
	if (!user) redirect(`/auth?next=/create/recent/${type}/${id}`)

	const model = await getModel(id, user.email).catch((error) => {
		if (isInvalidId(error)) return null
		throw error
	})
	if (!model || model.modelType !== type || !getGarment(model.modelType)) notFound()

	const {name, desc, sizeType, modelColor, backgroundColor, decalsData} = model
	return <Studio key={id} type={type} design={{id, name, desc, sizeType, modelColor, backgroundColor, decals: decalsData}}/>
}
