import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "./auth";

export async function getCurrentUser() {
  const cookieStore = await cookies();

  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  return verifySessionToken(token);
}

export async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    return new Response(JSON.stringify({ message: "Not logged in" }), {
      status: 401,
    });
  }

  if (user.role !== "admin") {
    return new Response(JSON.stringify({ message: "Admins only" }), {
      status: 403,
    });
  }

  return null;
}
