import { Suspense } from "react";
import ResetPasswordForm from "@/app/(auth)/_components/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
