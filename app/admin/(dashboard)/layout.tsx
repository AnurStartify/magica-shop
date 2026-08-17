import type { ReactNode } from "react"
import { requireAdmin } from "@/lib/admin-auth"
import { AdminNav } from "@/components/admin/admin-nav"

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin()
  return (
    <div className="admin-surface flex min-h-svh flex-col bg-background md:flex-row">
      <AdminNav email={user.email} />
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  )
}
