import type { StorybookConfig } from '@storybook/react-vite'
import tailwindcss from '@tailwindcss/vite'

const config: StorybookConfig = {
	stories: ['./**/*.mdx', './**/*.stories.@(js|jsx|mjs|ts|tsx)'],
	addons: [
		'@chromatic-com/storybook',
		'@storybook/addon-vitest',
		'@storybook/addon-a11y',
		'@storybook/addon-docs',
	],
	framework: '@storybook/react-vite',
	staticDirs: ['./public'],
	viteFinal: config => ({
		...config,
		plugins: [...(config.plugins ?? []), tailwindcss()],
		// resolve path aliases defined in `tsconfig.json` `compilerOptions.paths`
		resolve: { ...config.resolve, tsconfigPaths: true },
	}),
}

export default config
