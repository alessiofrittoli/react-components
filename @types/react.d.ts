import type * as React from "react";

declare module "react" {
	interface DOMAttributes {
		/**
		 * Describe the role of an `HTMLElement` - usefull when inspecting elements in the DOM.
		 *
		 */
		"data-role"?: string;
	}

	interface HTMLAttributes<T> extends AriaAttributes, DOMAttributes<T> {
		style?:
			| {
					[key: string]: React.CSSProperties;
			  }
			| React.CSSProperties;
	}

	interface CSSProperties {
		[key: `--${string}`]: string | number | undefined;
	}
}
