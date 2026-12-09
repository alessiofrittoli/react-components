export interface CreateDisplacementImageDataParams {
	/**
	 * A previously created `HTMLCanvasElement` that can be used for 2D rendering.
	 *
	 */
	canvas?: HTMLCanvasElement
	/**
	 * A previously created `ImageData` that can be re-used for 2D rendering.
	 *
	 * This helps rendering to be way more responsive.
	 */
	image?: ImageData
	/**
	 * The image width in pixels.
	 *
	 */
	width: number
	/**
	 * The image width in pixels.
	 *
	 */
	height: number
}

export interface CreateImageDataResult {
	/**
	 * The previously or newly created `HTMLCanvasElement` used for 2D rendering.
	 *
	 */
	canvas: HTMLCanvasElement
	/**
	 * The 2D context used for rendering.
	 *
	 */
	context: CanvasRenderingContext2D
	/**
	 * The previously or newly created `ImageData`.
	 *
	 */
	image: ImageData
}

export const createImageData = (params: CreateDisplacementImageDataParams): CreateImageDataResult => {
	const { width, height, canvas = document.createElement('canvas'), image: _image } = params

	const sizesChanged = canvas.width !== width || canvas.height !== height

	canvas.width = width
	canvas.height = height

	const context = canvas.getContext('2d')

	if (!context) {
		throw new Error('2d context not available.')
	}

	const createNewImageData = sizesChanged || !_image
	const image = !createNewImageData ? _image : context.createImageData(width, height)

	return { canvas, context, image }
}
