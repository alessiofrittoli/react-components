export interface DrawDisplacementMapBaseParams {
	/**
	 * The displacement map width in pixels.
	 *
	 */
	width: number
	/**
	 * The displacement map width in pixels.
	 *
	 */
	height: number
	/**
	 * The displacement spread inside the rendered image.
	 *
	 * @default 26
	 */
	bezel?: number
	/**
	 * The displacement map image border-radius.
	 *
	 * @default 0
	 */
	radius?: number
	/**
	 * @default 1
	 */
	scale?: number
}

interface CreateDisplacementImageDataParams extends Pick<DrawDisplacementMapBaseParams, 'width' | 'height'> {
	/**
	 * A previously created `HTMLCanvasElement` that can be used for 2D rendering.
	 *
	 */
	canvas?: HTMLCanvasElement
}

interface CreateImageDataResult {
	/**
	 * The previously or newly created `HTMLCanvasElement` used for 2D rendering.
	 *
	 */
	canvas: HTMLCanvasElement
	/**
	 * The 2D context used for rendering.
	 *
	 */
	context: CanvasRenderingContext2D
	/**
	 * The newly created `ImageData`.
	 *
	 */
	image: ImageData
}

export const createImageData = (params: CreateDisplacementImageDataParams): CreateImageDataResult => {
	const { width, height, canvas = document.createElement('canvas') } = params

	canvas.width = width
	canvas.height = height

	const context = canvas.getContext('2d')

	if (!context) {
		throw new Error('2d context not available.')
	}

	const image = context.createImageData(width, height)

	return { canvas, context, image }
}

interface SDFParams {
	/**
	 * TODO: document this property.
	 */
	cx: number
	/**
	 * TODO: document this property.
	 */
	cy: number
	/**
	 * TODO: document this property.
	 */
	hx: number
	/**
	 * TODO: document this property.
	 */
	hy: number
	/**
	 * TODO: document this property.
	 */
	r: number
}

// todo: document what this function does.
// todo: give to this function a meaningful name
const sdf = ({ cx, cy, hx, hy, r }: SDFParams): number => {
	const radius = Math.min(r, hx, hy)
	const qx = Math.abs(cx - hx) - (hx - radius)
	const qy = Math.abs(cy - hy) - (hy - radius)

	return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius
}

export type DrawDisplacementMapParams = CreateDisplacementImageDataParams & DrawDisplacementMapBaseParams

export interface DrawStandardLiquidGlassDisplacementMapResult {
	canvas: HTMLCanvasElement
	context: CanvasRenderingContext2D
	image: ImageData
}

export const drawStandardLiquidGlassDisplacementMap = (
	params: DrawDisplacementMapParams,
): DrawStandardLiquidGlassDisplacementMapResult => {
	const { width: _width, height: _height, radius: _radius = 0, scale = 1, bezel = 26 } = params

	const width = Math.ceil(_width * scale)
	const height = Math.ceil(_height * scale)
	const radius = Math.ceil(_radius * scale)

	const { canvas, context, image } = createImageData({ ...params, width, height })

	const px = image.data
	const hx = width / 2
	const hy = height / 2

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const cx = x + 0.5
			const cy = y + 0.5

			const depth = -sdf({ cx, cy, hx, hy, r: radius })

			let red = 128
			let green = 128

			if (depth > 0 && depth < bezel) {
				const gx =
					sdf({ cx: cx + 1, cy, hx, hy, r: radius }) - sdf({ cx: cx - 1, cy, hx, hy, r: radius })
				const gy =
					sdf({ cx, cy: cy + 1, hx, hy, r: radius }) - sdf({ cx, cy: cy - 1, hx, hy, r: radius })

				const len = Math.hypot(gx, gy) || 1
				const t = 1 - depth / bezel
				const m = 1 - Math.sqrt(1 - t * t) // circular bezel profile

				red = 128 - (gx / len) * m * 127
				green = 128 - (gy / len) * m * 127
			}

			const i = (y * width + x) * 4

			px[i] = red
			px[i + 1] = green
			px[i + 2] = 128
			px[i + 3] = 255
		}
	}

	context.putImageData(image, 0, 0)

	return { canvas, context, image }
}

type Filter =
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

export const formatFilters = (...args: (Processing | Processing[] | undefined)[]): string[] => {
	const entries = args.filter(Boolean).flat() as Processing[]

	return entries
		.map(entry => Array.from(Object.entries(entry)).map(([filter, value]) => `${filter}(${value})`))
		.flat()
}
