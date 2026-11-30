/**
 * Layout for admin routes.
 *
 * Deliberately a bare pass-through: the admin dashboard renders its own
 * header/navigation (and the login screen its own full-screen markup), so no
 * public chrome is added here.
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
