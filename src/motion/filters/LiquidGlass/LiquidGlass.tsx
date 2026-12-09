'use client'

import type {
	DisplacementDrawFunction,
	DrawDisplacementMap,
	DrawDisplacementMapBaseParams,
} from '@/motion/filters/LiquidGlass/utils/displacementMap'
import type { PostProcessing, PreProcessing } from '@/motion/filters/LiquidGlass/utils/cssFilters'
import { memo, useCallback, useId, useImperativeHandle, useMemo, useRef } from 'react'
import { useDisplacementMap } from '@/motion/filters/LiquidGlass/useDisplacementMap'
import { formatCssFilters } from '@/motion/filters/LiquidGlass/utils/cssFilters'
import { useResizeObserver } from '@alessiofrittoli/react-hooks'
import type { HTMLMotionProps, MotionValue } from 'motion/react'
import { m, useMotionValue, useTransform } from 'motion/react'
import type { Omit } from '@alessiofrittoli/type-utils'

export type { PreProcessing, PostProcessing } from '@/motion/filters/LiquidGlass/utils/cssFilters'
export type { DisplacementDrawFunction } from '@/motion/filters/LiquidGlass/utils/displacementMap'

const getDistortion = ({
	distortion,
	dispersion,
	multiplier = 1,
}: {
	distortion: number
	dispersion: number
	multiplier?: number
}): number => (dispersion <= 0 ? distortion : distortion * (1 + (dispersion / 100) * multiplier))

export interface LiquidGlassAPI {
	/**
	 * A motion value to define how refraction distortion affects underlying graphics.
	 *
	 */
	distortion: MotionValue<number>
	/**
	 * A motion value to define how chromatic aberration affects the underlying graphics.
	 *
	 */
	dispersion: MotionValue<number>
	/**
	 * Render a new displacement map with the given parameters.
	 *
	 */
	renderDisplacementMap: (params?: Partial<DrawDisplacementMapBaseParams>) => void
}

export interface LiquidGlassProps extends React.PropsWithChildren<
	Omit<HTMLMotionProps<'div'>, 'ref' | 'children'>
> {
	ref?: React.RefObject<LiquidGlassAPI | null>
	/**
	 * Defines how refraction distortion affects underlying graphics.
	 *
	 * @default 72
	 */
	distortion?: number | MotionValue<number>
	/**
	 * Defines how refraction get spread inside the element.
	 *
	 * @default 26
	 */
	bezel?: number
	/**
	 * Defines how chromatic aberration affects the underlying graphics.
	 *
	 * @default 12
	 */
	dispersion?: number | MotionValue<number>
	/**
	 * Defines displacement map scale-up rendering.
	 *
	 * @default 1
	 */
	scale?: number
	/**
	 * The element border-radius in pixels. It is used to correctly render the refraction displacement map.
	 *
	 */
	borderRadius?: number
	/**
	 * An object defining backdrop pre-processing filters (applied before liquid-glass filter).
	 *
	 */
	preProcessing?: PreProcessing
	/**
	 * An object defining backdrop post-processing filters (applied after liquid-glass filter).
	 *
	 */
	postProcessing?: PostProcessing
	/**
	 * A custom displacement map image URL or data URL. When provided, it replaces the generated map.
	 *
	 */
	displacementMap?: string
	/**
	 * A custom callback executed when a new displacement map get rendered.
	 *
	 */
	onDisplacementMapRender?: (data: DrawDisplacementMap) => void
	/**
	 * A custom function used to render the displacement map.
	 *
	 */
	drawDisplacement?: DisplacementDrawFunction
}

/**
 * [Examples](https://codeboss.app/tools/liquid-glass)
 */
export const LiquidGlass: React.FC<LiquidGlassProps> = memo(
	({
		ref,
		distortion: initialDistortion = 72,
		bezel: initialBezel = 26,
		dispersion: initialDispersion = 12,
		scale: initialScale = 1,
		borderRadius: radius = 0,
		className,
		transition,
		preProcessing,
		postProcessing,
		style: { backdropFilter, ...style } = {},
		children,
		displacementMap: customDisplacementMap,
		drawDisplacement: drawFunction,
		onDisplacementMapRender,
		...props
	}) => {
		const filterId = useId()

		const wrapperRef = useRef<HTMLDivElement>(null)
		const filterRef = useRef<SVGFilterElement>(null)
		const refractionImageRef = useRef<SVGFEImageElement>(null)

		const motionDistortion = useMotionValue<number>(
			typeof initialDistortion === 'number' ? initialDistortion : initialDistortion.get(),
		)
		const distortion = typeof initialDistortion === 'number' ? motionDistortion : initialDistortion

		const motionDispersion = useMotionValue<number>(
			typeof initialDispersion === 'number' ? initialDispersion : initialDispersion.get(),
		)
		const dispersion = typeof initialDispersion === 'number' ? motionDispersion : initialDispersion

		// this could have a single control for green channel distortion
		const gChDistortion = useTransform<number, number>(
			[distortion, dispersion],
			([distortion, dispersion]) => getDistortion({ distortion, dispersion, multiplier: 1 }),
		)

		// this could have a single control for blue channel distortion
		const bChDistortion = useTransform<number, number>(
			[distortion, dispersion],
			([distortion, dispersion]) => getDistortion({ distortion, dispersion, multiplier: 2 }),
		)

		const bezel = useMemo(() => Math.max(0, initialBezel), [initialBezel])
		const scale = useMemo(() => Math.max(1, initialScale), [initialScale])

		const lastDrawParams = useRef<Partial<DrawDisplacementMapBaseParams>>({ bezel, scale, radius })

		const draw = useDisplacementMap({ drawFunction })

		const updateRender = useCallback(
			(params: Partial<DrawDisplacementMapBaseParams> = lastDrawParams.current) => {
				if (!filterRef.current || !refractionImageRef.current) {
					return
				}

				const {
					width = lastDrawParams.current?.width,
					height = lastDrawParams.current?.height,
					bezel = lastDrawParams.current?.bezel,
					scale = lastDrawParams.current?.scale,
					radius = lastDrawParams.current?.radius,
				} = params

				if (typeof width === 'undefined' || typeof height === 'undefined') {
					return
				}

				const drawParams = { width, height, bezel, scale, radius }

				lastDrawParams.current = drawParams

				filterRef.current.setAttribute('width', width.toString())
				filterRef.current.setAttribute('height', height.toString())

				refractionImageRef.current.setAttribute('width', width.toString())
				refractionImageRef.current.setAttribute('height', height.toString())

				if (customDisplacementMap) {
					return
				}

				const result = draw(drawParams)
				const imageUrl = result.canvas.toDataURL()

				refractionImageRef.current.setAttribute('href', imageUrl)

				onDisplacementMapRender?.(result)
			},
			[customDisplacementMap, draw, onDisplacementMapRender],
		)

		/**
		 * Draw Displacement Map when main wrapper Element size changes.
		 *
		 */
		useResizeObserver({
			target: wrapperRef,
			onResize: useCallback(
				entries => {
					const [entry] = entries

					const [size] = entry.borderBoxSize
					const width = size.inlineSize
					const height = size.blockSize

					updateRender({ width, height })
				},
				[updateRender],
			),
		})

		const cssFilter = useMemo(
			() =>
				[
					...formatCssFilters(
						preProcessing,
						{
							url: `#${filterId}`,
						},
						postProcessing,
					),
					backdropFilter,
				]
					.filter(Boolean)
					.join(' '),
			[filterId, preProcessing, postProcessing, backdropFilter],
		)

		useImperativeHandle<LiquidGlassAPI, LiquidGlassAPI>(ref, () => ({
			distortion,
			dispersion,
			renderDisplacementMap: updateRender,
		}))

		return (
			<m.div
				ref={wrapperRef}
				className={className}
				transition={transition}
				{...props}
				style={{
					backdropFilter: cssFilter,
					borderRadius: radius,
					...style,
				}}
			>
				{children}
				<svg aria-hidden={true} width={0} height={0} style={{ position: 'absolute' }}>
					<defs>
						<filter
							ref={filterRef}
							id={filterId}
							x={0}
							y={0}
							filterUnits='userSpaceOnUse'
							primitiveUnits='userSpaceOnUse'
							colorInterpolation='sRGB'
							colorInterpolationFilters='sRGB'
						>
							<feImage
								x={0}
								y={0}
								ref={refractionImageRef}
								href={customDisplacementMap}
								preserveAspectRatio='none'
								result='refractionMap'
							/>
							<feGaussianBlur
								stdDeviation={1.2}
								edgeMode='duplicate'
								in='refractionMap'
								result='map'
							/>
							{/* Red channel */}
							<m.feDisplacementMap
								in='SourceGraphic'
								in2='map'
								scale={distortion}
								transition={transition}
								xChannelSelector='R'
								yChannelSelector='G'
								result='dr'
							/>
							<feColorMatrix
								in='dr'
								type='matrix'
								values='1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0'
								result='r'
							/>
							<m.feDisplacementMap
								in='SourceGraphic'
								in2='map'
								scale={gChDistortion}
								xChannelSelector='R'
								yChannelSelector='G'
								result='dg'
							/>
							{/* Green channel */}
							<feColorMatrix
								in='dg'
								type='matrix'
								values='0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0'
								result='g'
							/>
							{/* Blue channel */}
							<m.feDisplacementMap
								in='SourceGraphic'
								in2='map'
								scale={bChDistortion}
								xChannelSelector='R'
								yChannelSelector='G'
								result='db'
							/>
							<feColorMatrix
								in='db'
								type='matrix'
								values='0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0'
								result='b'
							/>
							{/* merge R and G */}
							<feComposite in='r' in2='g' operator='arithmetic' k2='1' k3='1' result='rg' />
							{/* merge RG and B */}
							<feComposite in='rg' in2='b' operator='arithmetic' k2='1' k3='1' />
						</filter>
					</defs>
				</svg>
			</m.div>
		)
	},
)

LiquidGlass.displayName = 'LiquidGlass'
