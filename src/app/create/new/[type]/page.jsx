import {notFound} from "next/navigation"
import Studio from "@/components/studio/studio"
import {getGarment} from "@/lib/garments"

export const generateMetadata = ({params}) => ({title: `New ${getGarment(params.type)?.name.toLowerCase() ?? "design"}`})

export default function NewDesignPage({params, searchParams}) {
	if (!getGarment(params.type)) notFound()
	const color = /^[\da-f]{6}$/i.test(searchParams.color) ? `#${searchParams.color}` : null
	return <Studio key={params.type} type={params.type} design={color ? {modelColor: color} : null}/>
}
