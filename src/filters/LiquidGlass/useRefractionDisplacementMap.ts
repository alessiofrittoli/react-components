import { drawStandardLiquidGlassDisplacementMap, type DrawDisplacementMapBaseParams } from './utils'
import { useCallback, useRef } from 'react'

/**
 *
 * @param width The rendered image width in pixels.
 * @param height The rendered image height in pixels.
 * @param radius The rendered image border radius.
 * @param bezel The edge spread.
 * @returns
 */
export const useRefractionDisplacementMap = (params: Partial<DrawDisplacementMapBaseParams> = {}) => {
	const {
		width: initialWidth = 0,
		height: initialHeight = 0,
		bezel: initialBezel = 26,
		radius: initialRadius = 0,
		scale: initialScale = 1,
	} = params

	const canvasRef = useRef<HTMLCanvasElement>(null)
	const imageDataRef = useRef<ImageData>(null)

	const draw = useCallback(
		(params: Partial<DrawDisplacementMapBaseParams> = {}) => {
			const {
				width = initialWidth,
				height = initialHeight,
				radius = initialRadius,
				bezel = initialBezel,
				scale = initialScale,
			} = params

			const result = drawStandardLiquidGlassDisplacementMap({
				width,
				height,
				radius,
				bezel,
				scale,
				canvas: canvasRef.current || undefined,
				image: imageDataRef.current || undefined,
			})

			const { canvas, image } = result

			canvasRef.current = canvas
			imageDataRef.current = image

			return result
		},
		[initialBezel, initialHeight, initialRadius, initialWidth, initialScale],
	)

	return draw
}
