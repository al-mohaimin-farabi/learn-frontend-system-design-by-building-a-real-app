// The cart page is a client component, and a client component cannot name the page.
// This layout can, and it wraps the page without changing it.
export const metadata = { title: "Your cart" };

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
