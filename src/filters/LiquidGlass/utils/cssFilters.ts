export type Filter =
	| 'blur'
	| 'brightness'
	| 'contrast'
	| 'drop-shadow'
	| 'grayscale'
	| 'hue-rotate'
	| 'invert'
	| 'opacity'
	| 'saturate'
	| 'sepia'
	| 'url'

type Processing = Partial<Record<Filter, string>>

export type PreProcessing = Processing[]
export type PostProcessing = Processing[]

export const formatCssFilters = (...args: (Processing | Processing[] | undefined)[]): string[] => {
	const entries = args.filter(Boolean).flat() as Processing[]

	return entries
		.map(entry =>
			Array.from(Object.entries(entry)).map(([filter, value]) => value && `${filter}(${value})`),
		)
		.filter(Boolean)
		.flat()
}
