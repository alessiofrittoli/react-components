<h1 align="center">React Components 🧩</h1>
<p align="center">
  TypeScript React Components
</p>
<p align="center">
  <a href="https://npmjs.org/package/@alessiofrittoli/react-components">
    <img src="https://img.shields.io/npm/v/@alessiofrittoli/react-components" alt="Latest version"/>
  </a>
  <a href="https://coveralls.io/github/alessiofrittoli/react-components">
    <img src="https://coveralls.io/repos/github/alessiofrittoli/react-components/badge.svg" alt="Test coverage"/>
  </a>
  <a href="https://socket.dev/npm/package/@alessiofrittoli/react-components/overview">
    <img src="https://socket.dev/api/badge/npm/package/@alessiofrittoli/react-components" alt="Socket Security score"/>
  </a>
  <a href="https://npmjs.org/package/@alessiofrittoli/react-components">
    <img src="https://img.shields.io/npm/dm/@alessiofrittoli/react-components.svg" alt="npm downloads"/>
  </a>
  <a href="https://bundlephobia.com/package/@alessiofrittoli/react-components">
    <img src="https://badgen.net/bundlephobia/dependency-count/@alessiofrittoli/react-components" alt="Dependencies"/>
  </a>
  <a href="https://libraries.io/npm/%40alessiofrittoli%2Freact-components">
    <img src="https://img.shields.io/librariesio/release/npm/@alessiofrittoli/react-components" alt="Dependencies status"/>
  </a>
</p>
<p align="center">
  <a href="https://bundlephobia.com/package/@alessiofrittoli/react-components">
    <img src="https://badgen.net/bundlephobia/min/@alessiofrittoli/react-components" alt="minified"/>
  </a>
  <a href="https://bundlephobia.com/package/@alessiofrittoli/react-components">
    <img src="https://badgen.net/bundlephobia/minzip/@alessiofrittoli/react-components" alt="minizipped"/>
  </a>
  <a href="https://bundlephobia.com/package/@alessiofrittoli/react-components">
    <img src="https://badgen.net/bundlephobia/tree-shaking/@alessiofrittoli/react-components" alt="Tree shakable"/>
  </a>
</p>
<p align="center">
  <a href="https://github.com/sponsors/alessiofrittoli">
    <img src="https://img.shields.io/static/v1?label=Fund%20this%20package&message=%E2%9D%A4&logo=GitHub&color=%23DB61A2" alt="Fund this package"/>
  </a>
</p>

[sponsor-badge]: https://img.shields.io/static/v1?label=Fund%20this%20package&message=%E2%9D%A4&logo=GitHub&color=%23DB61A2
[sponsor-url]: https://github.com/sponsors/alessiofrittoli

### Table of Contents

- [Getting started](#getting-started)
- [Development](#development)
  - [Local development](#local-development)
  - [Production build](#production-build)
  - [Unit tests](#unit-tests)
    - [Run tests with coverage](#run-tests-with-coverage)
  - [Contributing](#contributing)
  - [Security](#security)
- [API Reference](#api-reference)
  - [Components](#components)
    - [`<ThemeProvider />`](#themeprovider-)
    - [High Order Components](#high-order-components)
      - [`<InView />`](#inview-)
      - [`<Portal />`](#portal-)
      - [`<Stack />`](#stack-)
      - [`WithGenerator`](#withgenerator)

---

### Getting started

Run the following command to start using `react-components` in your projects:

```bash
npm i @alessiofrittoli/react-components
```

or using `pnpm`

```bash
pnpm i @alessiofrittoli/react-components
```

---

### Development

Run the following to start development

```shell
nvm use

pnpm i
```

#### Local development

Run the following

```shell
pnpm dev
```

This will generate unminified output code, sourcemaps and will enable source file watcher.

##### Motion Components development

Motion Components animations work only if builds share the same imported motion library (react-components->apps) and this is not achievable when running `pnpm dev`
and linking the result in the testing project with `"@alessiofrittoli/react-components": "link:../react-components"`.

To do that you need to leverage pnpm workspace features.

```
my-workspace
├── my-project
├── react-components
└── pnpm-workspace.yaml
```

```yaml
# my-workspace/pnpm-workspace.yaml
packages:
  - my-project
  - react-components
```

```json
# my-workspace/my-project/package.json
{
  "dependencies": {
    "@alessiofrittoli/react-components": "workspace:^",
  }
}
```

```bash
cd my-workspace && pnpm i && pnpm -D my-project dev
```

---

#### Production build

Run the following to create a local production build

```shell
pnpm build
```

This will generate minified output code without sourcemaps.

---

#### Unit tests

Run all the defined test suites by running the following:

```shell
# Run tests and watch file changes.
pnpm test:watch

# Run tests in a CI environment.
pnpm test:ci
```

---

##### Run tests with coverage

An HTTP server is then started to serve coverage files from `./coverage` folder.

⚠️ You may see a blank page the first time you run this command. Simply refresh the browser to see the updates.

```shell
pnpm test:coverage:serve
```

---

#### Contributing

Contributions are truly welcome!

Please refer to the [Contributing Doc](./CONTRIBUTING.md) for more information on how to start contributing to this project.

Help keep this project up to date with [GitHub Sponsor][sponsor-url].

[![GitHub Sponsor][sponsor-badge]][sponsor-url]

---

#### Security

If you believe you have found a security vulnerability, we encourage you to **_responsibly disclose this and NOT open a public issue_**. We will investigate all legitimate reports. Email `security@alessiofrittoli.it` to disclose any security vulnerabilities.

---

### API Reference

#### Components

##### `<ThemeProvider />`

`ThemeProvider` provides the current theme state and theme actions to its descendants through [`useTheme`](./src/theme/useTheme.ts). Wrap your application with it to read the system dark mode preference and let users switch between light and dark mode:

```tsx
import { ThemeProvider } from '@alessiofrittoli/react-components/theme'

export const App = () => (
  <ThemeProvider>
    <YourApp />
  </ThemeProvider>
)
```

Use `useTheme()` inside the provider to access `isDarkMode`, `isDarkOS`, `toggleDarkMode()`, `enableDarkMode()`, and `disableDarkMode()`. The provider applies `dark` or `light` to the document's root element and persists the user's selection.

If your project uses Tailwind CSS, you can improve its `dark:` variant to respond to both the provider's theme class and the operating system preference by importing the package stylesheet after Tailwind in your CSS entry point:

```less
@use 'tailwindcss';
@use '@alessiofrittoli/react-components/theme/style';
```

The stylesheet defines a custom `dark` variant that respects `.dark` and system dark mode, while `.light` explicitly opts out of dark styles.

###### `useTheme()`

Returns the theme context value. It must be called by a component rendered inside `ThemeProvider`.

| Property          | Type         | Description                                     |
| ----------------- | ------------ | ----------------------------------------------- |
| `isDarkMode`      | `boolean`    | Whether dark mode is currently active.          |
| `isDarkOS`        | `boolean`    | Whether the operating system prefers dark mode. |
| `toggleDarkMode`  | `() => void` | Toggles the active theme.                       |
| `enableDarkMode`  | `() => void` | Enables dark mode.                              |
| `disableDarkMode` | `() => void` | Disables dark mode.                             |

---

##### High Order Components

###### `<InView />`

A React higher-order component that renders its children based on their visibility within the viewport.

This Component uses [`useInView`](https://npmjs.com/package/@alessiofrittoli/react-hooks#useinview) hook under-the-hood so it may worth to take a look at the useInView [`API Reference`](https://npmjs.com/package/@alessiofrittoli/react-hooks#useinview) for a deep understanding on how it actually works.

<details>

<summary style="cursor:pointer">Component Props</summary>

| Property      | Type                                                | Default | Description                                                                                                                                                    |
| ------------- | --------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mountInView` | `boolean`                                           | `true`  | Indicates whether to mount/unmount children when in view.                                                                                                      |
| `children`    | `FunctionChildren<[ result: UseInViewReturnType ]>` | -       | A React.ReactNode or a callable function that returns a React.ReactNode.                                                                                       |
| `root`        | `Element\|Document\|false\|null`                    | -       | (Optional) Identifies the `Element` or `Document` whose bounds are treated as the bounding box of the viewport for the Element which is the observer's target. |
| `margin`      | `MarginType`                                        | -       | (Optional) A string, formatted similarly to the CSS margin property's value, which contains offsets for one or more sides of the root's bounding box.          |
| `amount`      | `'all'\|'some'\|number\|number[]`                   | -       | (Optional) The intersecting target thresholds.                                                                                                                 |
|               |                                                     |         | Threshold can be set to:                                                                                                                                       |
|               |                                                     |         | - `all` - `1` will be used.                                                                                                                                    |
|               |                                                     |         | - `some` - `0.5` will be used.                                                                                                                                 |
|               |                                                     |         | - `number`                                                                                                                                                     |
|               |                                                     |         | - `number[]`                                                                                                                                                   |
| `once`        | `boolean`                                           | -       | (Optional) By setting this to `true` the observer will be disconnected after the target Element enters the viewport.                                           |
| `initial`     | `boolean`                                           | -       | (Optional) Initial value. This value is used while server rendering then will be updated in the client based on target visibility. Default: `false`.           |
| `enable`      | `boolean`                                           | -       | (Optional) Defines the initial observation activity. Use the returned `setEnabled` to update this state. Default: `true`.                                      |
| `onIntersect` | `OnIntersectStateHandler`                           | -       | (Optional) A custom callback executed when target element's visibility has crossed one or more thresholds.                                                     |
|               |                                                     |         | This callback is awaited before any state update.                                                                                                              |
|               |                                                     |         | If an error is thrown the React State update won't be fired.                                                                                                   |
|               |                                                     |         | ⚠️ Wrap your callback with `useCallback` to avoid unnecessary `IntersectionObserver` recreation.                                                               |
| `onEnter`     | `OnIntersectHandler`                                | -       | (Optional) A custom callback executed when target element is entering the viewport.                                                                            |
|               |                                                     |         | This callback is awaited before any state update.                                                                                                              |
|               |                                                     |         | If an error is thrown the React State update won't be fired.                                                                                                   |
|               |                                                     |         | ⚠️ Wrap your callback with `useCallback` to avoid unnecessary `IntersectionObserver` recreation.                                                               |
| `onExit`      | `OnIntersectHandler`                                | -       | (Optional) A custom callback executed when target element is exiting the viewport.                                                                             |
|               |                                                     |         | This callback is awaited before any state update.                                                                                                              |
|               |                                                     |         | If an error is thrown the React State update won't be fired.                                                                                                   |
|               |                                                     |         | ⚠️ Wrap your callback with `useCallback` to avoid unnecessary `IntersectionObserver` recreation.                                                               |
| `...`         | `React.ComponentProps<'div'>`                       | -       | (Optional) Props added to the internal observed HTMLDivElement.                                                                                                |

</details>

---

<details>

<summary style="cursor:pointer">Usage</summary>

###### Basic usage

```tsx
'use client'

// ClientComponent.tsx
const ClientComponent: React.FC = () => {
  useEffect(() => {
    console.log('ClientComponent entered viewport.')
    return () => {
      console.log('ClientComponent exited viewport.')
    }
  }, [])

  return <div>ClientComponent</div>
}

// ServerComponent.tsx

import { InView } from '@alessiofrittoli/react-components/client'

const ServerComponent: React.FC = () => (
  <InView>
    <ClientComponent />
  </InView>
)
```

---

###### Server-Render initial value

By default `<InView />` mounts/unmounts its children based on intersection within the viewport.
If your component renders important SEO informations, mounting/unmounting your component only when is in the viewport may not the best option since
the rendered content won't be part of the server-rendered web page.

To ensure your content is delivered in the server-rendered web page, you may want to set the `initial` prop to `true`.

```tsx
import { InView } from '@alessiofrittoli/react-components/client'

const Component: React.FC = () => (
  <InView initial>
    <h1>I&apos;ll be in the source page!</h1>
  </InView>
)
```

Alternatively you can set the `mountInView` prop to `false`, which prevents the mount/unmount life-cycle, and then pass a callable function as `children`.

By passing a callable function as `children` you'll earn access to the [`useInView`](https://npmjs.com/package/@alessiofrittoli/react-hooks#useinview) result data.

```tsx
import { InView } from '@alessiofrittoli/react-components/client'

const Component: React.FC = () => (
  <InView mountInView={false}>
    {({ inView, enabled, isExiting, setEnabled, setInView, observer }) => (
      <h1
        style={{
          opacity: inView ? 1 : 0,
          transition: 'opacity 1s ease',
        }}
      >
        I&apos;ll be in the source page!
      </h1>
    )}
  </InView>
)
```

</details>

---

###### `<Portal />`

The Portal React Component allows you to easly leverage the `createPortal` API exported by React.

<details>

<summary style="cursor:pointer">Component Props</summary>

| Property   | Type              | Description                                                                                 |
| ---------- | ----------------- | ------------------------------------------------------------------------------------------- |
| `selector` | `string`          | A valid CSS selector string targeting a DOM element where `children` will be injected into. |
| `children` | `React.ReactNode` | (Optional) The Component children rendered inside the queried DOM element if found.         |

</details>

---

<details>

<summary style="cursor:pointer">Usage</summary>

```tsx
import { Portal } from "@alessiofrittoli/react-components/client";

export const MyComponent: React.FC<> = () => (
  <Portal selector="#target">Content inside target DOM element.</Portal>
);
```

</details>

---

###### `<Stack />`

Easily stack components avoiding creating a big Component stack pyramid.

<details>

<summary style="cursor:pointer">Component Props</summary>

| Property     | Type               | Description                                                                                   |
| ------------ | ------------------ | --------------------------------------------------------------------------------------------- |
| `components` | `StackComponent[]` | An Array of Components or Component and props. The Component must accept and return children. |
| `children`   | `React.ReactNode`  | (Optional) The Component children.                                                            |

</details>

---

<details>

<summary style="cursor:pointer">Usage</summary>

###### Basic usage

```tsx
import { Stack } from '@alessiofrittoli/react-components'

export const ProviderExample: React.FC<React.PropsWithChildren> = ({ children }) => {
  // ...
  return <div>{children}</div>
}

export const AppProviders: React.FC<React.PropsWithChildren> = ({ children }) => (
  <Stack
    components={[
      ProviderExample,
      AppProvider1,
      AppProvider2,
      AppProvider3,
      // ...
    ]}
  >
    {children}
  </Stack>
)
```

---

###### Component with props

Use `StackComponent<typeof ComponentReference>` to add type safety to the passed props.

```tsx
import { Stack, type StackComponent } from '@alessiofrittoli/react-components'

type ProviderExampleProps = React.PropsWithChildren<{
  /** Example required prop */
  className: string
}>

export const ProviderExample: React.FC<React.PropsWithChildren> = ({ className, children }) => (
  <div className={className}>{children}</div>
)

export const AppProviders: React.FC<React.PropsWithChildren> = ({ children }) => (
  <Stack
    components={[
      [ProviderExample, { className: 'some-class-name' }] as StackComponent<typeof ProviderExample>,
      AppProvider1,
      AppProvider2,
      AppProvider3,
      // ...
    ]}
  >
    {children}
  </Stack>
)
```

</details>

---

###### `WithGenerator`

Transform your generator function into a React.js Component.

<details>

<summary style="cursor:pointer">Type Parameters</summary>

| Parameter | Default   | Description      |
| --------- | --------- | ---------------- |
| `T`       | `unknown` | Component types. |

</details>

---

<details>

<summary style="cursor:pointer">Parameters</summary>

| Parameter | Type                                                                                | Description                   |
| --------- | ----------------------------------------------------------------------------------- | ----------------------------- |
| `fn`      | `( props: T ) => AsyncGenerator<React.ReactNode, React.ReactNode, React.ReactNode>` | The async generator function. |

</details>

---

<details>

<summary style="cursor:pointer">Usage</summary>

###### Stream Content from a React Component

```tsx
import { WithGenerator } from '@alessiofrittoli/react-components'

interface StepProps {
  someProp: string
}

export const Steps = WithGenerator<StepProps>(async function* ({ someProp }) {
  let i = 0

  yield (
    <h1>
      Step {++i} - {someProp}
    </h1>
  )

  // simulate an async task by awaiting a void Promise
  await new Promise<void>(resolve => setTimeout(resolve, 2000))

  yield (
    <h1>
      Step {++i} - {someProp}
    </h1>
  )

  // simulate an async task by awaiting a void Promise
  await new Promise<void>(resolve => setTimeout(resolve, 2000))

  return (
    <h1>
      Step {++i} - {someProp} - Stream finished
    </h1>
  )
})
```

</details>

---

### Made with ☕

<table style='display:flex;gap:20px;'>
  <tbody>
    <tr>
      <td>
        <img alt="avatar" src='https://avatars.githubusercontent.com/u/35973186' style='width:60px;border-radius:50%;object-fit:contain;'>
      </td>
      <td>
        <table style='display:flex;gap:2px;flex-direction:column;'>
          <tbody>
              <tr>
                <td>
                  <a href='https://github.com/alessiofrittoli' target='_blank' rel='noopener'>Alessio Frittoli</a>
                </td>
              </tr>
              <tr>
                <td>
                  <small>
                    <a href='https://alessiofrittoli.it' target='_blank' rel='noopener'>https://alessiofrittoli.it</a> |
                    <a href='mailto:info@alessiofrittoli.it' target='_blank' rel='noopener'>info@alessiofrittoli.it</a>
                  </small>
                </td>
              </tr>
          </tbody>
        </table>
      </td>
    </tr>
  </tbody>
</table>
