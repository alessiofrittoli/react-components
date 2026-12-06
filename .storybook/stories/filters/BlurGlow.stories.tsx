import { BlurGlow, type BlurGlowProps } from '@/filters/BlurGlow'
import type { Meta, StoryObj } from '@storybook/react-vite'

interface BlurGlowRenderProps extends BlurGlowProps {
	/**
	 * The preview viedeo.
	 *
	 */
	video?: string
}

const videos = ['/videos/mock-vod.mp4', '/videos/mock-vod-2.mp4']

const meta = {
	component: BlurGlow,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
	},
	args: {
		video: '/videos/mock-vod.mp4',
	},
	argTypes: {
		video: {
			description: 'The video to render in this story.',
			type: 'string',
			options: videos,
			control: {
				type: 'select',
				labels: Object.fromEntries(videos.map((src, index) => [src, `Video ${index + 1}`])),
			},
		},
	},
	render({ video, ...props }) {
		return (
			<div className='w-120 max-w-full min-h-[50vh] flex items-center'>
				<BlurGlow {...props}>
					<video
						src={video}
						// src='/videos/mock-vod-2.mp4'
						className='aspect-video rounded-3xl border border-black/10 dark:border-white/10'
						controls
						autoPlay
						playsInline
						muted
						loop
					/>
				</BlurGlow>
			</div>
		)
	},
} satisfies Meta<BlurGlowRenderProps>

export default meta

type Story = StoryObj<typeof meta>

export const Primary: Story = {}
