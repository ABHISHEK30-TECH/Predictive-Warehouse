"use client";

import { usePathname } from "next/navigation";

export function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  // Also active on inner pages, e.g. /blog/my-post
  const active = pathname === href || pathname.startsWith(href + "/");

  return (
    <a
      href={href}
      aria-current={active ? "page" : undefined}
      // DESIGN: forest text with a coral line
      className={`relative w-fit py-2 font-medium text-forest after:absolute after:bottom-1 after:left-1/2 after:h-[2.5px] after:-translate-x-1/2 after:rounded-full after:bg-coral after:transition-all after:duration-300 ${
        active
          ? "after:w-[calc(100%+12px)]"
          : "after:w-0 hover:after:w-[calc(100%+12px)]"
      }`}
    >
      {label}
    </a>
  );
}
