export { default as proxy } from "next-auth/middleware"

// https://next-auth.js.org/tutorials/securing-pages-and-api-routes
export const config = {
  // Protect everything except:
  // - /login
  // - NextAuth auth endpoints
  // - static assets & Next internals
  matcher: [
    "/((?!api|login|signup|_next/static|_next/image|favicon.ico|logo.png|icons/).*)",
  ],
};
