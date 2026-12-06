/// <reference types='vitest/config' />

import { viteConfig } from '@alessiofrittoli/package-configs/vite'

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
	test: {
		environment: 'jsdom',
		setupFiles: ['vitest-jsdom-setup.ts'],
		include: ['__tests__/**/*.test.(ts|tsx)'],
		// projects: [
		// 	{
		// 		extends: true,
		// 		test: {
		// 			name: 'jsdom',
		// 			environment: 'jsdom',
		// 			include: ['__tests__/**/*.test.(ts|tsx)'],
		// 			setupFiles: ['__tests__/jsdom-setup.ts'],
		// 		},
		// 	},
		// ],
	},
})
