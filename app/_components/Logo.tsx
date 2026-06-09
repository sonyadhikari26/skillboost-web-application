import Link from "next/link";

export default function Logo({
  variant = "default",
}: {
  variant?: "default" | "light";
}) {
  const className =
    variant === "light"
      ? "text-xl font-extrabold tracking-tight text-white"
      : "text-xl font-extrabold tracking-tight text-indigo-600";

  return (
    <Link href="/" className={className}>
      SkillBoost
    </Link>
  );
}
