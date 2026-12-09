/// <reference types='vitest/config' />

// import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { viteConfig } from '@alessiofrittoli/package-configs/vite'
import react from '@vitejs/plugin-react'
// import { playwright } from '@vitest/browser-playwright'
// import { fileURLToPath } from 'node:url'
// import path from 'node:path'

// const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url))

console.log(
	`
____________________________________________________________________________________________________
        ____                  __     ______                                             __
       / __ \\___  ____ ______/ /_   / ____/___  ____ ___  ____  ____  ____  ___  ____  / /______
      / /_/ / _ \\/ __ \\\`/___/ __/  / /   / __ \\/ __ \\\`__\\/ __ \\/ __ \\/ __ \\/ _ \\/ __ \\/ __/ ___/
     / _, _/  __/ /_/ / /__/ /_   / /___/ /_/ / / / / / / /_/ / /_/ / / / /  __/ / / / /_(__  )
    /_/ |_|\\___/\\__,_/\\___/\\__/   \\____/\\____/_/ /_/ /_/ .___/\\____/_/ /_/\\___/_/ /_/\\__/____/
                                                      /_/
____________________________________________________________________________________________________
`,
)

export default viteConfig({
	plugins: [react()],
	test: {
		environment: 'jsdom',
		setupFiles: ['vitest-jsdom-setup.ts'],
		include: ['__tests__/**/*.test.(ts|tsx)'],
		// projects: [
		// 	{
		// 		extends: true,
		// 		plugins: [
		// 			// The plugin will run tests for the stories defined in your Storybook config
		// 			// See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
		// 			storybookTest({ configDir: path.join(dirname, '.storybook') }),
		// 		],
		// 		test: {
		// 			name: 'storybook',
		// 			browser: {
		// 				enabled: true,
		// 				headless: true,
		// 				provider: playwright({}),
		// 				instances: [{ browser: 'chromium' }],
		// 			},
		// 		},
		// 	},
		// ],
	},
})
