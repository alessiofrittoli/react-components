'use client'

import type {
	DrawDisplacementMapBaseParams,
	PostProcessing,
	PreProcessing,
} from '@/filters/LiquidGlass/utils'
import { useRefractionDisplacementMap } from '@/filters/LiquidGlass/useRefractionDisplacementMap'
import { useCallback, useEffect, useId, useMemo, useRef } from 'react'
import { useResizeObserver } from '@alessiofrittoli/react-hooks'
import { formatFilters } from '@/filters/LiquidGlass/utils'
import { m, type HTMLMotionProps } from 'motion/react'

export type { PreProcessing, PostProcessing } from '@/filters/LiquidGlass/utils'

export interface LiquidGlassProps extends React.PropsWithChildren<Omit<HTMLMotionProps<'div'>, 'children'>> {
	/**
	 * Defines how refraction distortion affects underlying graphics.
	 *
	 * @default 72
	 */
	strength?: number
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
	dispersion?: number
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
}

/**
 * [Examples](https://codeboss.app/tools/liquid-glass)
 */
export const LiquidGlass: React.FC<LiquidGlassProps> = ({
	ref,
	strength: initialStrength = 72,
	bezel: initialBezel = 26,
	dispersion = 12,
	borderRadius = 0,
	className,
	transition,
	preProcessing,
	postProcessing,
	style: { backdropFilter, ...style } = {},
	children,
	...props
}) => {
	const filterId = useId()

	const wrapperRef = useRef<HTMLDivElement>(null)
	const filterRef = useRef<SVGFilterElement>(null)
	const refractionImageRef = useRef<SVGFEImageElement>(null)

	const strength = useMemo(() => Math.max(0, initialStrength), [initialStrength])
	const bezel = useMemo(() => Math.max(0, initialBezel), [initialBezel])

	const draw = useRefractionDisplacementMap()

	const setRef = useCallback(
		(node: HTMLDivElement | null) => {
			wrapperRef.current = node

			if (typeof ref === 'function') {
				return ref(node)
			}

			if (ref) {
				ref.current = node
			}
		},
		[ref],
	)

	const updateRender = useCallback(
		(params: DrawDisplacementMapBaseParams) => {
			if (!filterRef.current || !refractionImageRef.current) {
				return
			}

			const { width, height } = params

			filterRef.current.setAttribute('width', width.toString())
			filterRef.current.setAttribute('height', height.toString())

			refractionImageRef.current.setAttribute('href', draw(params))
			refractionImageRef.current.setAttribute('width', width.toString())
			refractionImageRef.current.setAttribute('height', height.toString())
		},
		[draw],
	)

	useResizeObserver({
		target: wrapperRef,
		onResize: useCallback(
			entries => {
				const [entry] = entries

				const size = entry.borderBoxSize[0]
				const width = size.inlineSize
				const height = size.blockSize

				updateRender({
					width,
					height,
					bezel,
					radius: borderRadius,
				})
			},
			[bezel, borderRadius, updateRender],
		),
	})

	useEffect(() => {
		if (!wrapperRef.current) {
			return
		}

		const width = wrapperRef.current.clientWidth
		const height = wrapperRef.current.clientHeight

		updateRender({
			width,
			height,
			bezel,
			radius: borderRadius,
		})
	}, [bezel, borderRadius, updateRender])

	const cssFilter = useMemo(
		() =>
			[
				...formatFilters(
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

	return (
		<m.div
			ref={setRef}
			className={className}
			transition={transition}
			{...props}
			style={{
				backdropFilter: cssFilter,
				borderRadius,
				...style,
			}}
		>
			{children}
			<svg aria-hidden={true} width={0} height={0} style={{ position: 'absolute' }}>
				<defs>
					<filter
						ref={filterRef}
						id={filterId}
						filterUnits='userSpaceOnUse'
						primitiveUnits='userSpaceOnUse'
						colorInterpolation='sRGB'
						colorInterpolationFilters='sRGB'
						x='0'
						y='0'
						width='340'
						height='210'
					>
						<feImage
							ref={refractionImageRef}
							x='0'
							y='0'
							width='340'
							height='210'
							preserveAspectRatio='none'
							result='refractionMap'
						/>
						<m.feGaussianBlur
							in='refractionMap'
							initial={{
								stdDeviation: 1,
							}}
							animate={{
								stdDeviation: 1.2,
							}}
							exit={{
								stdDeviation: 10,
							}}
							transition={transition}
							edgeMode='duplicate'
							result='map'
						/>
						{/* Red channel - kept as unique channel when no dispersion is given */}
						<m.feDisplacementMap
							in='SourceGraphic'
							in2='map'
							initial={{
								attrScale: 0,
							}}
							animate={{
								attrScale: strength,
							}}
							exit={{
								attrScale: 0,
							}}
							transition={transition}
							xChannelSelector='R'
							yChannelSelector='G'
							result='dr'
						/>
						{dispersion > 0 && (
							<>
								{/* Red channel */}
								<feColorMatrix
									in='dr'
									type='matrix'
									values='1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0'
									result='r'
								/>
								{/* Green channel */}
								<feDisplacementMap
									in='SourceGraphic'
									in2='map'
									scale={strength * (1 + (dispersion / 100) * 1)}
									xChannelSelector='R'
									yChannelSelector='G'
									result='dg'
								/>
								<feColorMatrix
									in='dg'
									type='matrix'
									values='0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0'
									result='g'
								/>
								{/* Blue channel */}
								<feDisplacementMap
									in='SourceGraphic'
									in2='map'
									scale={strength * (1 + (dispersion / 100) * 2)}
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
								<feComposite in='r' in2='g' operator='arithmetic' k2='1' k3='1' result='rg' />
								<feComposite in='rg' in2='b' operator='arithmetic' k2='1' k3='1' />
							</>
						)}
					</filter>
				</defs>
			</svg>
		</m.div>
	)
}
