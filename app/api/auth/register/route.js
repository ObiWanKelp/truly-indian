// app/api/auth/register/route.js
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { hashPassword } from "@/lib/auth";

export async function POST(req) {
  await connectDB();
  const { name, email, password } = await req.json();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || !email || !password) {
    return Response.json({ message: "Missing fields" }, { status: 400 });
  }
  if (!emailRegex.test(email)) {
    return Response.json(
      { message: "Invalid email address." },
      { status: 400 },
    );
  }
  if (password.length < 8) {
    return Response.json(
      { message: "Password must be at least 8 characters" },
      { status: 400 },
    );
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return Response.json(
      { message: "An account with this email already exists." },
      { status: 409 },
    );
  }

  const hashed = await hashPassword(password);

  await User.create({ name, email: email.toLowerCase(), password: hashed });

  return Response.json({ message: "User registered ✅" });
}
