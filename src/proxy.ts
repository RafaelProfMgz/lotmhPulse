import { NextResponse, type NextRequest } from "next/server";
import { authorizedAdmin } from "@/lib/admin-auth";
export function proxy(request: NextRequest) {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (!username || !password)
    return new NextResponse("Acesso administrativo não configurado.", {
      status: 503,
      headers,
    });
  if (
    !authorizedAdmin(request.headers.get("authorization"), username, password)
  )
    return new NextResponse("Acesso restrito ao administrador.", {
      status: 401,
      headers: {
        ...headers,
        "WWW-Authenticate": 'Basic realm="LotmhPulse Admin", charset="UTF-8"',
      },
    });
  const response = NextResponse.next();
  for (const [name, value] of Object.entries(headers))
    response.headers.set(name, value);
  return response;
}
export const config = { matcher: ["/admin/:path*"] };
