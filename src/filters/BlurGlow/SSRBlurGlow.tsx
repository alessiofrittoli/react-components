'use cache'

import { __INTERNAL__BlurGlow, type BlurGlowProps } from './__INTERNAL__BlurGlow'
import { randomUUID } from '@alessiofrittoli/math-utils'
import type { Omit } from '@alessiofrittoli/type-utils'

export type { BlurGlowProps } from './__INTERNAL__BlurGlow'

/**
 * Server Side Rendered BlurGlow SVG filter.
 *
 * @example
 *
 * ```tsx
 * const MyServerComponent: React.FC = () => (
 * 	<BlurGlow>
 * 		source graphic
 * 	</BlurGlow>
 * )
 * ```
 */
export const BlurGlow: React.FC<Omit<BlurGlowProps, 'id'>> = async props => (
	<__INTERNAL__BlurGlow id={randomUUID()} {...props} />
)
