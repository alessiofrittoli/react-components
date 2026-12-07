import type { LazyFeatureBundle } from 'motion/react'

export const loadDomMaxAnimations: LazyFeatureBundle = () =>
	import('@/motion/HOC/LazyMotion/features/domMax').then(res => res.default)
