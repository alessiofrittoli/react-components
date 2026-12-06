'use client'

import { __INTERNAL__BlurGlow, type BlurGlowProps } from './__INTERNAL__BlurGlow'
import type { Omit } from '@alessiofrittoli/type-utils'
import { useId } from 'react'

export type { BlurGlowProps } from './__INTERNAL__BlurGlow'

export const BlurGlow: React.FC<Omit<BlurGlowProps, 'id'>> = props => (
	<__INTERNAL__BlurGlow id={useId()} {...props} />
)
