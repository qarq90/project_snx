import {notFound} from "next/navigation"
import Studio from "@/components/studio/studio"
import {getGarment} from "@/lib/garments"

export async function generateMetadata({params}) {
	const {type} = await params
	return {title: `New ${getGarment(type)?.name.toLowerCase() ?? "design"}`}
}

export default async function NewDesignPage({params, searchParams}) {
	const {type} = await params
	const query = await searchParams
	if (!getGarment(type)) notFound()
	const color = /^[\da-f]{6}$/i.test(query.color) ? `#${query.color}` : null
	return <Studio key={type} type={type} design={color ? {modelColor: color} : null}/>
}
