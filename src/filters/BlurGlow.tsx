import type { Vector2 } from '@alessiofrittoli/math-utils'
import type { Omit } from '@alessiofrittoli/type-utils'
import { memo, useId } from 'react'

export interface BlurGlowProps extends Omit<
	React.ComponentProps<'filter'>,
	'id' | 'stdDeviation' | 'offset'
> {
	/**
	 * The blur std deviation.
	 *
	 * @default 30
	 */
	stdDeviation?: number
	/**
	 * The blur filter saturation [0-1].
	 *
	 */
	saturation?: number
	/**
	 * The opacity [0-1].
	 *
	 * @default 1
	 */
	opacity?: number
	/**
	 * Defines the blur offset in pixels for each coordinate.
	 *
	 */
	offset?: Partial<Vector2>
	/**
	 * Defines the blur spreading in pixels.
	 *
	 */
	spread?: number
	/**
	 * Indicates whether to render the source of the gaussian blur filter.
	 *
	 * @default true
	 */
	renderSource?: boolean
}

const SIZE = 500
const BLUR_RESULT = 'blur'
const SPREAD_RESULT = 'spread'
const COLOR_CORRECTION_RESULT = 'colorCorrection'
const OPACITY_RESULT = 'opacity'
const OFFSET_RESULT = 'offset'

export const BlurGlow: React.FC<BlurGlowProps> = memo(
	({
		stdDeviation = 30,
		saturation,
		opacity,
		offset,
		spread,
		renderSource = true,
		style: { filter, msFilter, WebkitFilter, ...style } = {},
		className,
		children,
		...props
	}) => {
		const id = useId()
		const willColorCorrect = typeof saturation !== 'undefined' && !isNaN(saturation)
		const willEditOpacity = typeof opacity !== 'undefined' && !isNaN(opacity)
		const blurResult = willColorCorrect ? COLOR_CORRECTION_RESULT : BLUR_RESULT
		const filterUrl = `url(#blur-${id})`

		return (
			<div
				className={className}
				style={{
					...style,
					filter: [filterUrl, filter].filter(Boolean).join(' '),
					msFilter: [filterUrl, msFilter || filter].filter(Boolean).join(' '),
					WebkitFilter: [filterUrl, WebkitFilter || filter].filter(Boolean).join(' '),
				}}
			>
				{children}
				<svg aria-hidden={true} width={0} height={0} style={{ position: 'absolute' }}>
					<filter
						x={`${SIZE / -2}%`}
						y={`${SIZE / -2}%`}
						width={`${SIZE}%`}
						height={`${SIZE}%`}
						colorInterpolation='sRGB'
						colorInterpolationFilters='sRGB'
						{...props}
						id={`blur-${id}`}
					>
						{spread && (
							<feMorphology
								in='SourceGraphic'
								operator='dilate'
								radius={spread}
								result={SPREAD_RESULT}
							/>
						)}

						<feGaussianBlur
							in={spread ? SPREAD_RESULT : 'SourceGraphic'}
							stdDeviation={stdDeviation}
							result={BLUR_RESULT}
						/>

						{willColorCorrect && (
							<feColorMatrix
								type='saturate'
								in={BLUR_RESULT}
								values={`${saturation}`}
								result={COLOR_CORRECTION_RESULT}
							/>
						)}

						{willEditOpacity && (
							<feComponentTransfer in={blurResult} result={OPACITY_RESULT}>
								<feFuncA type='linear' slope={opacity} />
							</feComponentTransfer>
						)}

						{offset && (
							<feOffset
								in={willEditOpacity ? OPACITY_RESULT : BLUR_RESULT}
								dx={offset.x}
								dy={offset.y}
								result={OFFSET_RESULT}
							/>
						)}

						<feMerge>
							{!willEditOpacity ? (
								<feMergeNode in={offset ? OFFSET_RESULT : BLUR_RESULT} />
							) : (
								<feMergeNode in={offset ? OFFSET_RESULT : OPACITY_RESULT} />
							)}
							{renderSource && <feMergeNode in='SourceGraphic' />}
						</feMerge>
					</filter>
				</svg>
			</div>
		)
	},
)

BlurGlow.displayName = 'BlurGlow'
