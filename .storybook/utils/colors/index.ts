import type { DocsContainerProps } from '@storybook/addon-docs/blocks'
import type { Globals } from 'storybook/internal/csf'
import { create } from 'storybook/theming'

export const backgrounds = {
	light: { name: 'Light', value: '#FFFFFF' },
	dark: { name: 'Dark', value: '#1B1C1D' },
}

export const docsThemes = {
	light: create({
		base: 'light',
		appContentBg: backgrounds.light.value,
		textColor: backgrounds.dark.value,
	}),
	dark: create({ base: 'dark', appContentBg: backgrounds.dark.value, textColor: backgrounds.light.value }),
}

export type Background = keyof typeof backgrounds

/**
 * Reads the `backgrounds` global from the first story attached to the docs entry.
 * Falls back to `dark` for unattached MDX pages.
 */
export const getInitialBackground = (context: DocsContainerProps['context']): Background => {
	try {
		const [story] = context.componentStories()
		if (story) {
			const globals: Globals = context.getStoryContext(story)['globals']
			return globals['backgrounds']?.value ?? 'dark'
		}
	} catch {
		// unattached docs entry — no component stories
	}
	return 'dark'
}
