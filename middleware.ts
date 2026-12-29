import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
    const rawHost = req.headers.get("host") ?? "";
    const host = rawHost.split(":")[0].toLowerCase();
    const match = host.match(/^([a-z0-9-]+)\.(event|host)\.hiroek\.io$/);

    // Only the subdomain's home page is rewritten; other paths work as usual.
    if (!match || req.nextUrl.pathname !== "/") {
        return NextResponse.next();
    }

    const [, slug, kind] = match;
    const url = req.nextUrl.clone();
    url.pathname = `/${kind === "event" ? "event" : "user"}/${slug}`;
    url.searchParams.set("bySlug", "true");
    return NextResponse.rewrite(url);
}

export const config = {
    matcher: "/",
};
