export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-8 text-center text-sm text-slate-500">
        <p>&copy; {new Date().getFullYear()} SkillBoost. Learn smarter, teach better.</p>
      </div>
    </footer>
  );
}
