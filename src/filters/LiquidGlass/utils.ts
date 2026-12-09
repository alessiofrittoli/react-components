import type { Omit } from '@alessiofrittoli/type-utils'

export interface DrawDisplacementMapFunctionParams {
	data: ImageDataArray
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
}

export interface DrawDisplacementMapBaseParams extends Omit<DrawDisplacementMapFunctionParams, 'data'> {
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
	/**
	 * A previously created `ImageData` that can be re-used for 2D rendering.
	 *
	 * This helps rendering to be way more responsive.
	 */
	image?: ImageData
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
	 * The previously or newly created `ImageData`.
	 *
	 */
	image: ImageData
}

export const createImageData = (params: CreateDisplacementImageDataParams): CreateImageDataResult => {
	const { width, height, canvas = document.createElement('canvas'), image: _image } = params

	const sizesChanged = canvas.width !== width || canvas.height !== height

	canvas.width = width
	canvas.height = height

	const context = canvas.getContext('2d')

	if (!context) {
		throw new Error('2d context not available.')
	}

	const createNewImageData = sizesChanged || !_image
	const image = !createNewImageData ? _image : context.createImageData(width, height)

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

/**
 * Signed Distance Function.
 *
 * Get rounded rectangle Signed Distance.
 */
export const sdf = ({ cx, cy, hx, hy, r }: SDFParams): number => {
	const radius = Math.min(r, hx, hy)
	const qx = Math.abs(cx - hx) - (hx - radius)
	const qy = Math.abs(cy - hy) - (hy - radius)

	return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius
}

export interface DrawDisplacementMapParams
	extends CreateDisplacementImageDataParams, DrawDisplacementMapBaseParams {
	/**
	 * @default 1
	 */
	scale?: number
	drawFunction?: (params: DrawDisplacementMapFunctionParams) => ImageDataArray
}

export interface DrawDisplacementMap {
	canvas: HTMLCanvasElement
	context: CanvasRenderingContext2D
	image: ImageData
}

const MAX_SCALE = 3

const signedDistanceRoundedRectangle = (params: DrawDisplacementMapFunctionParams): ImageDataArray => {
	const { data: px, width, height, radius = 0, bezel = 26 } = params

	const hx = width / 2
	const hy = height / 2

	// Y-axis pass
	for (let y = 0; y < height; y++) {
		// X-axis pass
		for (let x = 0; x < width; x++) {
			const cx = x + 0.5
			const cy = y + 0.5

			/**
			 * Indicats how the current pixel is "inside" the rendering matrix.
			 *
			 */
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
				/**
				 * Displacement intensity.
				 *
				 */
				const intensity = 1 - Math.sqrt(1 - t * t) // circular bezel profile
				// const intensity = t * t * t * t * (3 - 2 * t) // curva smoothstep - effetto più "bold"

				// next formula - 128 - {axis}Direction * intensity * 127
				red = 128 - (gx / len) * intensity * 127
				green = 128 - (gy / len) * intensity * 127
			}

			const i = (y * width + x) * 4

			px[i] = red // red channel
			px[i + 1] = green // green channel
			px[i + 2] = 128 // neutral channel (no displacement)
			px[i + 3] = 255 // alpha channel (0 transparent -> 255 full opacity)
		}
	}

	return px
}

export const drawDisplacementMap = (params: DrawDisplacementMapParams): DrawDisplacementMap => {
	const {
		width: _width,
		height: _height,
		radius: _radius = 0,
		scale: _scale = 1,
		bezel: _bezel = 26,
		drawFunction = signedDistanceRoundedRectangle,
	} = params

	const scale = Math.min(MAX_SCALE, _scale)
	const width = Math.ceil(_width * scale)
	const height = Math.ceil(_height * scale)
	const radius = Math.ceil(_radius * scale)
	const bezel = Math.ceil(_bezel * scale)

	const { canvas, context, image } = createImageData({ ...params, width, height })

	drawFunction({ data: image.data, width, height, bezel, radius })

	context.putImageData(image, 0, 0)

	return { canvas, context, image }
}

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

export const formatFilters = (...args: (Processing | Processing[] | undefined)[]): string[] => {
	const entries = args.filter(Boolean).flat() as Processing[]

	return entries
		.map(entry =>
			Array.from(Object.entries(entry)).map(([filter, value]) => value && `${filter}(${value})`),
		)
		.filter(Boolean)
		.flat()
}
