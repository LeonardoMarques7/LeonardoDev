import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import fontUrl from "@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url";
import portraitUrl from "./images/portrait.webp";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "./app.css";

export function links() {
  return [
    { rel: "icon", type: "image/png", href: "/icon.png" },
    { rel: "preload", as: "font", type: "font/woff2", href: fontUrl, crossOrigin: "anonymous" as const },
    { rel: "preload", as: "image", href: portraitUrl, fetchPriority: "high" as const },
  ];
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#eef2f9" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}
