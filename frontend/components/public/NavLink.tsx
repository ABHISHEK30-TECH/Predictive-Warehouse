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
      // CHANGED: line is higher (bottom-1), wider than the text and centred
      className={`relative w-fit py-2 font-medium after:absolute after:bottom-1 after:left-1/2 after:h-[2.5px] after:-translate-x-1/2 after:rounded-full after:bg-ocean-600 after:transition-all after:duration-300 ${
        active
          ? "text-ocean-600 after:w-[calc(100%+12px)]"
          : "text-ocean-900 after:w-0 hover:text-ocean-600 hover:after:w-[calc(100%+12px)]"
      }`}
    >
      {label}
    </a>
  );
}
