'use client'

import { loadDomMaxAnimations } from '@/motion/HOC/LazyMotion/features/loadDomMaxAnimations'
import { loadDomAnimations } from '@/motion/HOC/LazyMotion/features/loadDomAnimations'
import { LazyMotion as FramerLazyMotion, type LazyProps } from 'motion/react'
import type { Omit } from '@alessiofrittoli/type-utils'

export interface LazyMotionProps extends React.PropsWithChildren, Omit<LazyProps, 'features'> {
	/**
	 * Defines features to load.
	 *
	 * @default 'dom'
	 */
	features?: 'dom' | 'domMax'
}

export const LazyMotion: React.FC<LazyMotionProps> = ({ features = 'dom', ...props }) => (
	<FramerLazyMotion
		{...props}
		features={features === 'domMax' ? loadDomMaxAnimations : loadDomAnimations}
	/>
)
