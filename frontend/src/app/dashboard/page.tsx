import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const metadata = { title: "Dashboard · EmailBot" };

export const instant = false;

export default async function DashboardPage() {
  await connection();
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <DashboardShell
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      }}
    />
  );
}
