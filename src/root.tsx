import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import fontUrl from "@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2?url";
import portraitUrl from "./images/portrait.webp";
import "@fontsource-variable/instrument-sans/wght.css";
import "./app.css";
import "./mobile.css";
import "./stories/stories.css";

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
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#f5f8fe" />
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
