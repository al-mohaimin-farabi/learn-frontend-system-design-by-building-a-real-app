// A ref callback that moves keyboard focus to an element the moment it appears.
// Use it on the heading of a new screen (with tabIndex={-1}, so a heading can take
// focus). Without it, when the button you pressed disappears, focus falls back to the top
// of the page, a keyboard user has to Tab through everything again, and a screen reader
// says nothing about the new screen.
// It is defined once, outside any component, so React calls it only when the element
// first appears and never steals focus again on a later render.
export function focusOnMount(element: HTMLElement | null) {
  element?.focus();
}
