import type {
	CreateDisplacementImageDataParams,
	CreateImageDataResult,
} from '@/motion/filters/LiquidGlass/utils/createImageData'
import { signedDistanceRoundedRectangle } from '@/motion/filters/LiquidGlass/utils/signedDistanceRoundedRectangle'
import { createImageData } from '@/motion/filters/LiquidGlass/utils/createImageData'

export interface DrawDisplacementMapFunctionParams {
	/**
	 * The `ImageDataArray` where pixel data is added to.
	 *
	 */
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
	 * Defines the image size multiplier.
	 *
	 * @default 1
	 */
	scale?: number
}

/**
 * Describe a drawing function.
 *
 */
export type DisplacementDrawFunction = (params: DrawDisplacementMapFunctionParams) => ImageDataArray

export interface DrawDisplacementMapParams
	extends CreateDisplacementImageDataParams, DrawDisplacementMapBaseParams {
	/**
	 * A custom function used to render the displacement map.
	 *
	 * @default `signedDistanceRoundedRectangle`
	 */
	drawFunction?: DisplacementDrawFunction
}

export type DrawDisplacementMap = CreateImageDataResult

const MAX_SCALE = 3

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
