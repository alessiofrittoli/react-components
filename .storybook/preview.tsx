import { ThemedDocsContainer } from '@storybook/utils/colors/ThemedDocsContainer'
import { backgrounds } from '@storybook/utils/colors'
import { definePreview } from '@storybook/react-vite'
import addonDocs from '@storybook/addon-docs'
import addonA11y from '@storybook/addon-a11y'
import '@storybook/styles/preview.css'
import { LazyMotion } from '@/motion'

export default definePreview({
	addons: [addonA11y(), addonDocs()],
	parameters: {
		backgrounds: { options: backgrounds },
		docs: { container: ThemedDocsContainer },
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
	},
	decorators: [
		Story => (
			<LazyMotion>
				<Story />
			</LazyMotion>
		),
		(Story, { globals }) => (
			<div className={`story-decorator-root ${globals['backgrounds']?.value}`}>
				<Story />
			</div>
		),
	],
	initialGlobals: {
		backgrounds: { value: 'dark' },
	},
})
