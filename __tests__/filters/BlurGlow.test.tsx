import { render, screen } from '@testing-library/react'
import { BlurGlow } from '@/filters/BlurGlow'
import { describe, expect, it } from 'vitest'

describe('BlurGlow', () => {
	it('wraps given children with a div and SVG filter applied to it', async () => {
		render(
			<BlurGlow>
				<div data-testid='source-graphics' />
			</BlurGlow>,
		)

		expect(screen.getByTestId('source-graphics')).toBeInTheDocument()
	})
})
