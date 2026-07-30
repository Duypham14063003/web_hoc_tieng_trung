import { StudentPageShell } from "@/components/student/StudentPageShell";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <StudentPageShell>{children}</StudentPageShell>;
}
