import { reactProfile } from '@alessiofrittoli/package-configs/eslint/profiles/react'
import { config as AFReactHooksEslint } from '@alessiofrittoli/react-hooks/eslint'
import { eslintConfig } from '@alessiofrittoli/package-configs/eslint'
import { fixupConfigRules } from '@eslint/compat'
import storybook from 'eslint-plugin-storybook'
import { FlatCompat } from '@eslint/eslintrc'

const compat = new FlatCompat()

export default eslintConfig(
	...reactProfile,
	...fixupConfigRules(compat.extends('plugin:react-server-components/recommended')),
	...AFReactHooksEslint.recommended,
	// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
	// @ts-expect-error still to check if it's working
	...storybook.configs['flat/recommended'],
)
