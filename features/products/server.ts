// The server-side half of the products feature, for route handlers and Server Components.
// Kept apart from index.ts so a Client Component that imports the feature can never
// pull server-only code (cookies, secrets, request headers) into the browser bundle.
export { ProductDetails } from "./product-details";
