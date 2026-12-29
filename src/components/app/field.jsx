import {useId} from "react"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"

export default function Field({label, hint, as: Control = Input, className, ...props}) {
	const id = useId()
	return (
		<div className={className}>
			<Label htmlFor={id}>{label}</Label>
			<Control id={id} className="mt-2" aria-describedby={hint ? `${id}-hint` : undefined} {...props}/>
			{hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
		</div>
	)
}
