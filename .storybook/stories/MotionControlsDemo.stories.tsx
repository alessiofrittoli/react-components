'use client'

import { AnimatePresence, animate, m, useSpring } from 'motion/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
	},
	render() {
		const [show, setShow] = useState(false)

		const rotate = useSpring(-180)

		return (
			<div className='flex flex-col gap-8 items-center'>
				<div className='size-27'>
					<AnimatePresence>
						{show && (
							<m.div
								className='size-full bg-pink-400 rounded-2xl flex items-center justify-center'
								initial='initial'
								animate='animate'
								exit='exit'
								variants={{
									initial: { opacity: 0 },
									animate: { opacity: 1 },
									exit: { opacity: 0 },
								}}
								style={{ rotate }}
							>
								Content
							</m.div>
						)}
					</AnimatePresence>
				</div>
				<div className='flex flex-col gap-4'>
					<button
						className='cursor-pointer p-4 border border-black/10 dark:border-white/10'
							onClick={() => {
								if (show) {
									animate(rotate, 180)
									setShow(false)
								} else {
									rotate.jump(-180)
									setShow(true)
									animate(rotate, 0)
								}
							}}
					>
						Toggle mount
					</button>
					<input
						type='range'
						min={-360}
						max={360}
						step={1}
						defaultValue={-180}
						onChange={event => {
							rotate.set(Number(event.target.value))
						}}
					/>
				</div>
			</div>
		)
	},
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Primary: Story = {}
