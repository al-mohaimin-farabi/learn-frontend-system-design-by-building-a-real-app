// The checkout page is a client component, and a client component cannot name the page.
// This layout can, and it wraps the page without changing it.
export const metadata = { title: "Checkout" };

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
