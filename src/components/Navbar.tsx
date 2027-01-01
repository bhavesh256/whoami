"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
    ];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md">
      <nav className="flex h-14 w-full items-center justify-between px-6 sm:px-10 lg:px-16 xl:px-24">
        <Link
          href="/"
          className="font-mono text-sm tracking-tight text-zinc-100 transition hover:text-emerald-400"
        >
          bhavesh<span className="text-emerald-500">.</span>
        </Link>

        <ul className="flex items-center gap-6 text-sm sm:gap-8">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`transition ${
                    isActive
                      ? "font-medium text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}