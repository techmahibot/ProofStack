export { refreshSession as proxy } from "@/controllers/auth/refresh-session";

export const config = { matcher: ["/", "/dashboard/:path*", "/auth/:path*", "/api/github/:path*"] };
