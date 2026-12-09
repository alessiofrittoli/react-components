'use client'

import type {
	LiquidGlassProps,
	PostProcessing,
	PreProcessing,
	LiquidGlassAPI,
} from '@/filters/LiquidGlass/LiquidGlass'
import { useCallback, useState } from 'storybook/internal/preview-api'
import { AnimatePresence, m, useMotionValue } from 'motion/react'
import { LiquidGlass } from '@/filters/LiquidGlass/LiquidGlass'
import { useUpdateEffect } from '@alessiofrittoli/react-hooks'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { Omit } from '@alessiofrittoli/type-utils'
import { sdf } from '@/filters/LiquidGlass/utils'
import { useMemo, useRef } from 'react'
import { LazyMotion } from '@/motion'
import './LiquidGlass.css'
import { cn } from 'cn'

interface LiquidGlassRenderProps extends Omit<LiquidGlassProps, 'distortion' | 'dispersion'> {
	distortion?: number
	dispersion?: number
	//
	previewBackground: string
	background?: string
	border?: string
	// pre-processing
	preblur?: number
	prebrightness?: number
	precontrast?: number
	'predrop-shadow'?: string
	pregrayscale?: boolean
	'prehue-rotate'?: number
	preinvert?: boolean
	preopacity?: number
	presaturate?: number
	presepia?: boolean
	// post-processing
	postblur?: number
	postbrightness?: number
	postcontrast?: number
	'postdrop-shadow'?: string
	postgrayscale?: boolean
	'posthue-rotate'?: number
	postinvert?: boolean
	postopacity?: number
	postsaturate?: number
	postsepia?: boolean
}

const backgrounds = [
	'bg-animated-stripes',
	'background-1.jpg',
	'background-2.jpg',
	'background-3.jpg',
	'background-4.jpg',
	'background-5.jpg',
	'background-6.jpg',
	'background-7.jpg',
]

const meta = {
	component: () => {},
	tags: ['autodocs'],
	parameters: {
		layout: 'fullscreen',
	},
	args: {
		pregrayscale: false,
		preinvert: false,
		presepia: false,
		//
		previewBackground: 'background-1.jpg',
	},
	argTypes: {
		// Refraction
		distortion: {
			description: 'Defines how refraction distortion affects underlying graphics.',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 500,
			},
			table: {
				category: 'Refraction',
				defaultValue: {
					summary: '72',
				},
			},
		},
		bezel: {
			description: 'Defines how refraction get spread inside the element.',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 200,
			},
			table: {
				category: 'Refraction',
				defaultValue: {
					summary: '26',
				},
			},
		},
		dispersion: {
			description: 'Defines how chromatic aberration affects the underlying graphics.',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 200,
			},
			table: {
				category: 'Refraction',
				defaultValue: {
					summary: '12',
				},
			},
		},
		scale: {
			description: 'Defines displacement map scale-up rendering.',
			type: 'number',
			control: {
				type: 'range',
				min: 1,
				max: 3,
			},
			table: {
				category: 'Refraction',
				defaultValue: {
					summary: '1',
				},
			},
		},
		displacementMap: {
			description:
				'Optional custom displacement map image. Upload an image to replace the generated map.',
			control: {
				type: 'file',
				accept: 'image/*',
			},
			table: {
				category: 'Refraction',
			},
		},
		borderRadius: {
			description:
				'The element border-radius in pixels. It is used to correctly render the refraction displacement map.',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 200,
			},
			table: {
				category: 'Refraction',
				defaultValue: {
					summary: '40',
				},
			},
		},
		// Material
		background: {
			type: 'string',
			control: {
				type: 'color',
			},
			table: {
				category: 'Material',
			},
		},
		border: {
			type: 'string',
			control: {
				type: 'color',
			},
			table: {
				category: 'Material',
			},
		},
		// Pre-Processing
		preblur: {
			name: 'Blur',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 90,
			},
			table: {
				category: 'Pre-Processing',
			},
		},
		prebrightness: {
			name: 'Brightness',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 10,
				step: 0.1,
			},
			table: { category: 'Pre-Processing' },
		},
		precontrast: {
			name: 'Contrast',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 10,
			},
			table: {
				category: 'Pre-Processing',
			},
		},
		'predrop-shadow': {
			name: 'Drop Shadow',
			type: 'string',
			table: {
				category: 'Pre-Processing',
			},
		},
		pregrayscale: {
			name: 'Grayscale',
			type: 'boolean',
			table: {
				category: 'Pre-Processing',
			},
		},
		'prehue-rotate': {
			name: 'Hue Rotate',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 360,
			},
			table: {
				category: 'Pre-Processing',
			},
		},
		preinvert: {
			name: 'Invert',
			type: 'boolean',
			table: {
				category: 'Pre-Processing',
			},
		},
		preopacity: {
			name: 'Opacity',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 1,
				step: 0.01,
			},
			table: {
				category: 'Pre-Processing',
			},
		},
		presaturate: {
			name: 'Saturate',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 200,
			},
			table: {
				category: 'Pre-Processing',
			},
		},
		presepia: {
			name: 'Sepia',
			type: 'boolean',
			table: {
				category: 'Pre-Processing',
			},
		},
		// Post-Processing
		postblur: {
			name: 'Blur',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 90,
			},
			table: {
				category: 'Post-Processing',
			},
		},
		postbrightness: {
			name: 'Brightness',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 10,
				step: 0.1,
			},
			table: { category: 'Post-Processing' },
		},
		postcontrast: {
			name: 'Contrast',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 10,
			},
			table: {
				category: 'Post-Processing',
			},
		},
		'postdrop-shadow': {
			name: 'Drop Shadow',
			type: 'string',
			table: {
				category: 'Post-Processing',
			},
		},
		postgrayscale: {
			name: 'Grayscale',
			type: 'boolean',
			table: {
				category: 'Post-Processing',
			},
		},
		'posthue-rotate': {
			name: 'Hue Rotate',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 360,
			},
			table: {
				category: 'Post-Processing',
			},
		},
		postinvert: {
			name: 'Invert',
			type: 'boolean',
			table: {
				category: 'Post-Processing',
			},
		},
		postopacity: {
			name: 'Opacity',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 1,
				step: 0.01,
			},
			table: {
				category: 'Post-Processing',
			},
		},
		postsaturate: {
			name: 'Saturate',
			type: 'number',
			control: {
				type: 'range',
				min: 0,
				max: 200,
			},
			table: {
				category: 'Post-Processing',
			},
		},
		postsepia: {
			name: 'Sepia',
			type: 'boolean',
			table: {
				category: 'Post-Processing',
			},
		},
		// Preview
		previewBackground: {
			description: 'The preview background type.',
			type: 'string',
			options: backgrounds,
			control: {
				type: 'select',
				labels: Object.fromEntries(backgrounds.map((src, index) => [src, `Type ${index + 1}`])),
			},
			table: {
				category: 'Preview settings',
			},
		},
	},
	decorators: [
		Story => (
			<LazyMotion features='domMax' strict>
				<Story />
			</LazyMotion>
		),
	],
	render({
		// refraction
		distortion: storyDistortion,
		bezel,
		dispersion: storyDispersion,
		scale,
		borderRadius: radius,
		// material
		background,
		border,
		// pre-processing
		preblur,
		prebrightness,
		precontrast,
		'predrop-shadow': preDropShadow,
		pregrayscale,
		'prehue-rotate': preHueRotate,
		preinvert,
		preopacity,
		presaturate,
		presepia,
		// post-processing
		postblur,
		postbrightness,
		postcontrast,
		'postdrop-shadow': postDropShadow,
		postgrayscale,
		'posthue-rotate': postHueRotate,
		postinvert,
		postopacity,
		postsaturate,
		postsepia,
		//
		displacementMap,
		// preview
		previewBackground,
		...props
	}) {
		const liquidGlass = useRef<LiquidGlassAPI>(null)

		const [renderedDisplacementMap, setRenderedDisplacementMap] = useState<string | undefined>('')
		const [isDragging, setIsDragging] = useState(false)

		const animatedStripes = previewBackground === 'bg-animated-stripes'
		const isBackgroundImage = previewBackground !== 'bg-animated-stripes'

		const preProcessing: PreProcessing = useMemo(
			() => [
				{
					blur: typeof preblur === 'number' ? `${preblur}px` : undefined,
					brightness: typeof prebrightness === 'number' ? prebrightness.toString() : undefined,
					contrast: typeof precontrast === 'number' ? precontrast.toString() : undefined,
					'drop-shadow': preDropShadow,
					grayscale: pregrayscale ? Number(pregrayscale).toString() : undefined,
					'hue-rotate': typeof preHueRotate === 'number' ? `${preHueRotate}deg` : undefined,
					invert: preinvert ? Number(preinvert).toString() : undefined,
					opacity:
						typeof preopacity === 'number' && preopacity !== 1
							? preopacity.toString()
							: undefined,
					saturate: typeof presaturate === 'number' ? `${presaturate}%` : undefined,
					sepia: presepia ? Number(presepia).toString() : undefined,
				},
			],
			[
				preDropShadow,
				preHueRotate,
				preblur,
				prebrightness,
				precontrast,
				pregrayscale,
				preinvert,
				preopacity,
				presaturate,
				presepia,
			],
		)

		const postProcessing: PostProcessing = useMemo(
			() => [
				{
					blur: typeof postblur === 'number' ? `${postblur}px` : undefined,
					brightness: typeof postbrightness === 'number' ? postbrightness.toString() : undefined,
					contrast: typeof postcontrast === 'number' ? postcontrast.toString() : undefined,
					'drop-shadow': postDropShadow,
					grayscale: postgrayscale ? Number(postgrayscale).toString() : undefined,
					'hue-rotate': typeof postHueRotate === 'number' ? `${postHueRotate}deg` : undefined,
					invert: postinvert ? Number(postinvert).toString() : undefined,
					opacity:
						typeof postopacity === 'number' && postopacity !== 1
							? postopacity.toString()
							: undefined,
					saturate: typeof postsaturate === 'number' ? `${postsaturate}%` : undefined,
					sepia: postsepia ? Number(postsepia).toString() : undefined,
				},
			],
			[
				postDropShadow,
				postHueRotate,
				postblur,
				postbrightness,
				postcontrast,
				postgrayscale,
				postinvert,
				postopacity,
				postsaturate,
				postsepia,
			],
		)

		const storyDistortionInitial = storyDistortion ?? 72
		const storyDispersionInitial = storyDispersion ?? 12

		const motionDistortion = useMotionValue(storyDistortionInitial)
		const motionDispersion = useMotionValue(storyDispersionInitial)

		/**
		 * Re-Draw Displacement Map when one of the values in deps array changes.
		 *
		 */
		useUpdateEffect(() => {
			liquidGlass.current?.renderDisplacementMap({ bezel, scale, radius })
		}, [bezel, scale, radius])

		useUpdateEffect(() => {
			if (typeof storyDistortion !== 'number') {
				return
			}

			motionDistortion.set(storyDistortion)
		}, [motionDistortion, storyDistortion])

		useUpdateEffect(() => {
			if (typeof storyDispersion !== 'number') {
				return
			}

			motionDispersion.set(storyDispersion)
		}, [motionDispersion, storyDispersion])

		return (
			<div className='flex flex-col'>
				<div
					className={cn(
						'min-h-screen docs:!min-h-[50vh] flex justify-center overflow-hidden items-center',
						animatedStripes && previewBackground,
						isBackgroundImage && `bg-(image:--bg-image) bg-cover bg-center`,
					)}
					style={{
						'--bg-image': `url(/images/${previewBackground})`,
					}}
				>
					<AnimatePresence initial={false}>
						<m.div
							drag
							dragSnapToOrigin
							className={cn('cursor-grab', isDragging && 'cursor-grabbing')}
							onPointerDown={useCallback(() => {
								setIsDragging(true)
							}, [])}
							onDragEnd={useCallback(() => {
								setIsDragging(false)
							}, [])}
						>
							<LiquidGlass
								{...props}
								ref={liquidGlass}
								distortion={motionDistortion}
								dispersion={motionDispersion}
								borderRadius={radius}
								displacementMap={displacementMap}
								className='w-110 max-w-full aspect-video z-1'
								drawFunction={useCallback(params => {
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
													sdf({ cx: cx + 1, cy, hx, hy, r: radius }) -
													sdf({ cx: cx - 1, cy, hx, hy, r: radius })
												const gy =
													sdf({ cx, cy: cy + 1, hx, hy, r: radius }) -
													sdf({ cx, cy: cy - 1, hx, hy, r: radius })

												const len = Math.hypot(gx, gy) || 1
												const t = 1 - depth / bezel
												/**
												 * Displacement intensity.
												 *
												 */
												// const intensity = 1 - Math.sqrt(1 - t * t) // circular bezel profile
												const intensity = t * t * t * t * (3 - 2 * t) // curva smoothstep - effetto più "bold"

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
								}, [])}
								onDisplacementMapRender={useCallback(({ canvas }) => {
									setRenderedDisplacementMap(canvas.toDataURL())
								}, [])}
								style={useMemo(
									() => ({
										background,
										border: border && `2px solid ${border}`,
									}),
									[background, border],
								)}
								preProcessing={preProcessing}
								postProcessing={postProcessing}
							>
								Ciao
							</LiquidGlass>
						</m.div>
					</AnimatePresence>
				</div>
				<div className='p-10 flex items-center justify-center flex-col gap-4'>
					<h1 className='opacity-50'>Motion value controls</h1>
					<div className='flex flex-col'>
						<label>Distortion</label>
						<div className='flex items-center gap-2'>
							<input
								type='range'
								min={0}
								max={500}
								step={0.1}
								defaultValue={storyDistortionInitial}
								onChange={event => {
									const value = Number(event.target.value)
									motionDistortion.set(value)

									const preview = event.target.parentNode?.querySelector(
										'.value-preview',
									) as HTMLSpanElement | null

									if (!preview) {
										return
									}

									preview.innerText = value.toString()
								}}
							/>
							<span className='value-preview opacity-50 text-sm'>{storyDistortionInitial}</span>
						</div>
					</div>
					<div className='flex flex-col'>
						<label>RGB Dispersion</label>
						<div className='flex items-center gap-2'>
							<input
								type='range'
								min={0}
								max={200}
								step={0.1}
								defaultValue={storyDispersionInitial}
								onChange={event => {
									const value = Number(event.target.value)
									motionDispersion.set(value)

									const preview = event.target.parentNode?.querySelector(
										'.value-preview',
									) as HTMLSpanElement | null

									if (!preview) {
										return
									}

									preview.innerText = value.toString()
								}}
							/>
							<span className='value-preview opacity-50 text-sm'>{storyDispersionInitial}</span>
						</div>
					</div>
				</div>
				<div className='p-10 flex items-center justify-center flex-col gap-4'>
					<h1 className='opacity-50'>Rendered displacement map</h1>
					{displacementMap || renderedDisplacementMap ? (
						<img
							src={displacementMap || renderedDisplacementMap}
							className='w-110 max-w-full'
							style={{ borderRadius: radius }}
						/>
					) : (
						<div
							className='w-110 max-w-full border border-white/8 aspect-video'
							style={{ borderRadius: radius }}
						/>
					)}
				</div>
			</div>
		)
	},
} satisfies Meta<LiquidGlassRenderProps>

export default meta

type Story = StoryObj<typeof meta>

export const ClearGlass: Story = {
	args: {
		distortion: 72,
		bezel: 26,
		dispersion: 12,
		scale: 1,
		borderRadius: 40,
	},
}

export const FrostedGlass: Story = {
	args: {
		distortion: 72,
		bezel: 26,
		dispersion: 70,
		scale: 1,
		borderRadius: 40,
		//
		background: 'rgba(255, 255, 255, 0.1)',
		border: 'rgba(255, 255, 255, 0.08)',
		//
		preblur: 10,
		presaturate: 150,
	},
}

export const CustomDisplacementMap: Story = {
	args: {
		distortion: 72,
		bezel: 26,
		dispersion: 12,
		scale: 1,
		borderRadius: 40,
		//
		displacementMap: '/images/liquid-glass-displacement.svg',
	},
}
