import PasswordForm from "@/app/profile/password/PasswordForm";
import ProfileShell from "@/app/profile/ProfileShell";
import { fetchProfile } from "@/lib/actions/user-action";

export default async function PasswordPage() {
  const user = await fetchProfile();

  return (
    <ProfileShell
      user={user}
      title="Change Password"
      description="Update your password through the authorized Sprint 3 update API."
      active="password"
    >
      <PasswordForm />
    </ProfileShell>
  );
}
