"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { Icon, Logo } from "./Icon";

export function Header({ nav, announcement }: { nav: { label: string; href: string }[]; announcement: string }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const { count, setOpen: openCart } = useCart();
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const wide = window.matchMedia("(min-width: 1081px)");
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    navRef.current?.querySelector("button")?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
      toggle?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <a className="nn-skip" href="#main">Skip to content</a>
      {announcement && <div className="nn-announce"><p>{announcement}</p></div>}
      <header className={`nn-header${open ? " is-nav-open" : ""}`}>
        <div className="nn-container nn-header__bar">
          <button ref={toggleRef} className="nn-icon-btn nn-menu-toggle" type="button" aria-controls="nn-nav" aria-expanded={open} onClick={() => setOpen(!open)}>
            <Icon name="menu" />
            <span className="screen-reader-text">Menu</span>
          </button>
          <div className="nn-logo"><Link href="/" rel="home" aria-label="evenly home"><Logo /></Link></div>
          <nav id="nn-nav" ref={navRef} className={`nn-nav${open ? " is-open" : ""}`} aria-label="Main">
            <button className="nn-icon-btn nn-nav__close" type="button" onClick={() => setOpen(false)}>
              <Icon name="close" />
              <span className="screen-reader-text">Close menu</span>
            </button>
            <ul>
              {nav.map((item) => (
                <li key={item.href}><Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpen(false)}>{item.label}</Link></li>
              ))}
            </ul>
          </nav>
          {open && <button className="nn-nav__backdrop" type="button" tabIndex={-1} aria-hidden="true" onClick={() => setOpen(false)} />}
          <div className="nn-header__actions">
            <button className="nn-icon-btn" type="button" aria-expanded={search} aria-controls="ev-search" onClick={() => setSearch(!search)}>
              <Icon name="search" />
              <span className="screen-reader-text">Search</span>
            </button>
            <button id="ev-cart-button" className="nn-icon-btn nn-cart-link" type="button" aria-haspopup="dialog" onClick={() => openCart(true)}>
              <Icon name="cart" />
              <span className="screen-reader-text">Cart</span>
              <span className="nn-cart-count" aria-label={`${count} items in cart`}>{count}</span>
            </button>
          </div>
        </div>
        {search && (
          <div className="nn-search-panel" id="ev-search">
            <div className="nn-container">
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = String(new FormData(e.currentTarget).get("q") ?? "");
                  router.push(`/shop?q=${encodeURIComponent(q)}`);
                  setSearch(false);
                }}
              >
                <label className="screen-reader-text" htmlFor="nn-q">Search products</label>
                <input id="nn-q" name="q" type="search" placeholder="Search sleep, cramps, bloating…" autoFocus />
                <button className="nn-btn" type="submit">Search</button>
              </form>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
