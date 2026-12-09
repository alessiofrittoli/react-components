import type { DisplacementDrawFunction } from '@/motion/filters/LiquidGlass/utils/displacementMap'

interface SDFParams {
	/**
	 * X-coordinate of the rectangle's center.
	 *
	 */
	cx: number
	/**
	 * Y-coordinate of the rectangle's center.
	 *
	 */
	cy: number
	/**
	 * Half-width of the rectangle, before corner rounding.
	 *
	 */
	hx: number
	/**
	 * Half-height of the rectangle, before corner rounding.
	 *
	 */
	hy: number
	/**
	 * Radius of the rounded corners.
	 *
	 */
	r: number
}

/**
 * Signed Distance Function.
 *
 * Get rounded rectangle Signed Distance.
 */
const sdf = ({ cx, cy, hx, hy, r }: SDFParams): number => {
	const radius = Math.min(r, hx, hy)
	const qx = Math.abs(cx - hx) - (hx - radius)
	const qy = Math.abs(cy - hy) - (hy - radius)

	return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius
}

export const signedDistanceRoundedRectangle: DisplacementDrawFunction = params => {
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
					sdf({ cx: cx + 1, cy, hx, hy, r: radius }) - sdf({ cx: cx - 1, cy, hx, hy, r: radius })
				const gy =
					sdf({ cx, cy: cy + 1, hx, hy, r: radius }) - sdf({ cx, cy: cy - 1, hx, hy, r: radius })

				const len = Math.hypot(gx, gy) || 1
				const t = 1 - depth / bezel
				/**
				 * Displacement intensity.
				 *
				 */
				const intensity = 1 - Math.sqrt(1 - t * t) // circular bezel profile
				// const intensity = t * t * t * t * (3 - 2 * t) // curva smoothstep - effetto più "bold"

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
}
