export default function Footer() {
  return (
    <footer className="border-t border-white/5 px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <span className="font-mono text-xs text-mist-faint">
          © {new Date().getFullYear()} Mohamed Yusuf Abdi. Built with React, GSAP &amp; Framer Motion.
        </span>
        <span className="font-mono text-xs text-mist-faint">
          <a href="/ar/" hrefLang="ar" lang="ar" className="block transition-colors hover:text-mist sm:mr-4 sm:inline">
            محمد يوسف عبدي
          </a>
          <span className="text-blue">$</span> designed_in_malaysia --dark-mode
        </span>
      </div>
    </footer>
  );
}
