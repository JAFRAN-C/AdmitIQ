"use client";

import { useRouter } from "next/navigation";
import { StudentShell } from "@/components/StudentShell";
import { AuthPanel } from "@/features/auth/AuthPanel";

export default function LoginPage() {
  const router = useRouter();

  return (
    <StudentShell>
      <AuthPanel
        onSuccess={() => {
          router.push("/");
        }}
        onCancel={() => {
          router.push("/");
        }}
      />
    </StudentShell>
  );
}
