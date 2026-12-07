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
	} = params

	const canvasRef = useRef<HTMLCanvasElement>(null)

	const draw = useCallback(
		(params: Partial<DrawDisplacementMapBaseParams> = {}) => {
			const {
				width = initialWidth,
				height = initialHeight,
				radius = initialRadius,
				bezel = initialBezel,
			} = params

			const { canvas } = drawStandardLiquidGlassDisplacementMap({
				width,
				height,
				radius,
				bezel,
				canvas: canvasRef.current || undefined,
			})

			canvasRef.current = canvas

			return canvas.toDataURL()
		},
		[initialBezel, initialHeight, initialRadius, initialWidth],
	)

	return draw
}
