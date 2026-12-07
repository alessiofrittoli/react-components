import type { LiquidGlassProps, PostProcessing, PreProcessing } from '@/filters/LiquidGlass/LiquidGlass'
import { LiquidGlass } from '@/filters/LiquidGlass/LiquidGlass'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { LazyMotion } from '@/motion'
import './LiquidGlass.css'
import { cn } from 'cn'

interface LiquidGlassRenderProps extends LiquidGlassProps {
	background: string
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
		background: 'background-3.jpg',
	},
	argTypes: {
		background: {
			description: 'The preview background type.',
			type: 'string',
			options: backgrounds,
			control: {
				type: 'select',
				labels: Object.fromEntries(backgrounds.map((src, index) => [src, `Type ${index + 1}`])),
			},
		},
	},
	decorators: [
		(Story, { args: { background } }) => {
			const animatedStripes = background === 'bg-animated-stripes'
			const isBackgroundImage = background !== 'bg-animated-stripes'

			return (
				<LazyMotion features='domMax' strict>
					<div
						className={cn(
							'min-h-screen docs:!min-h-[50vh] flex items-center justify-center overflow-x-hidden',
							animatedStripes && background,
							isBackgroundImage && `bg-(image:--bg-image) bg-cover bg-center`,
						)}
						style={{
							'--bg-image': `url(/images/${background})`,
						}}
					>
						<Story />
					</div>
				</LazyMotion>
			)
		},
	],
	render() {
		const preProcessing: PreProcessing = [
			{
				blur: '1px',
				saturate: '150%',
			},
		]

		const postProcessing: PostProcessing = [
			{
				blur: '1px',
			},
		]

		return (
			<LiquidGlass
				drag
				dragSnapToOrigin
				className='w-110 aspect-video border border-white/8 bg-white/10'
				borderRadius={40}
				// preProcessing={preProcessing}
				// postProcessing={postProcessing}
			>
				Ciao
			</LiquidGlass>
		)
	},
} satisfies Meta<LiquidGlassRenderProps>

export default meta

type Story = StoryObj<typeof meta>

export const Primary: Story = {}
