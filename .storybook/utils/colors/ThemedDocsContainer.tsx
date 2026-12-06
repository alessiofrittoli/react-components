'use client'

import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks'
import { docsThemes, getInitialBackground, type Background } from '.'
import { GLOBALS_UPDATED } from 'storybook/internal/core-events'
import type { Globals } from 'storybook/internal/csf'
import { useEffect, useState } from 'react'

export const ThemedDocsContainer: React.FC<React.PropsWithChildren<DocsContainerProps>> = props => {
	const { context } = props
	const [background, setBackground] = useState<Background>(() => getInitialBackground(context))

	useEffect(() => {
		const onGlobalsUpdated = ({ globals }: { globals: Globals }): void =>
			setBackground(globals['backgrounds']?.value ?? 'dark')

		context.channel.on(GLOBALS_UPDATED, onGlobalsUpdated)

		return () => {
			context.channel.off(GLOBALS_UPDATED, onGlobalsUpdated)
		}
	}, [context.channel])

	return <DocsContainer {...props} theme={docsThemes[background] ?? docsThemes.dark} />
}
