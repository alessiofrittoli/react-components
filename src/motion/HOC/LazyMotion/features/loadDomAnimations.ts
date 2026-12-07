import type { LazyFeatureBundle } from 'motion/react'

export const loadDomAnimations: LazyFeatureBundle = () =>
	import('@/motion/HOC/LazyMotion/features/domAnimations').then(res => res.default)
