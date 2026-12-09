import {
	drawDisplacementMap,
	type DrawDisplacementMap,
	type DrawDisplacementMapBaseParams,
	type DrawDisplacementMapParams,
} from './utils'
import { useCallback, useRef } from 'react'

type DrawHandler = (params?: Partial<DrawDisplacementMapBaseParams>) => DrawDisplacementMap

export type UseRefractionDisplacementMapParams = Partial<
	DrawDisplacementMapBaseParams & Pick<DrawDisplacementMapParams, 'drawFunction'>
>

/**
 *
 * @param width The rendered image width in pixels.
 * @param height The rendered image height in pixels.
 * @param radius The rendered image border radius.
 * @param bezel The edge spread.
 * @returns
 */
export const useRefractionDisplacementMap = (
	params: Partial<DrawDisplacementMapBaseParams & Pick<DrawDisplacementMapParams, 'drawFunction'>> = {},
): DrawHandler => {
	const {
		width: initialWidth = 0,
		height: initialHeight = 0,
		bezel: initialBezel,
		radius: initialRadius,
		scale: initialScale,
		drawFunction,
	} = params

	const canvasRef = useRef<HTMLCanvasElement>(null)
	const imageDataRef = useRef<ImageData>(null)

	const draw = useCallback<DrawHandler>(
		(params = {}) => {
			const {
				width = initialWidth,
				height = initialHeight,
				radius = initialRadius,
				bezel = initialBezel,
				scale = initialScale,
			} = params

			const result = drawDisplacementMap({
				width,
				height,
				radius,
				bezel,
				scale,
				canvas: canvasRef.current || undefined,
				image: imageDataRef.current || undefined,
				drawFunction,
			})

			const { canvas, image } = result

			canvasRef.current = canvas
			imageDataRef.current = image

			return result
		},
		[initialBezel, initialHeight, initialRadius, initialWidth, initialScale, drawFunction],
	)

	return draw
}
