import type {
	DrawDisplacementMap,
	DrawDisplacementMapBaseParams,
	DrawDisplacementMapParams,
} from '@/motion/filters/LiquidGlass/utils/displacementMap'
import { drawDisplacementMap } from '@/motion/filters/LiquidGlass/utils/displacementMap'
import { useCallback, useRef } from 'react'

type DrawHandler = (params?: Partial<DrawDisplacementMapBaseParams>) => DrawDisplacementMap

export type UseRefractionDisplacementMapParams = Partial<
	DrawDisplacementMapBaseParams & Pick<DrawDisplacementMapParams, 'drawFunction'>
>

export const useDisplacementMap = (params: UseRefractionDisplacementMapParams = {}): DrawHandler => {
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
