import type { Meta, StoryObj } from '@storybook/react-vite'

const DemoComponent: React.FC = () => {
	return <h1>Demo Component</h1>
}

const meta = {
	component: DemoComponent,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<typeof DemoComponent>

export default meta

type Story = StoryObj<typeof meta>

export const Primary: Story = {}
