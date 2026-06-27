import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import "@/models/User";
import { getAccountDashboard } from "@/lib/account";

export async function GET() {
  await connectDB();

  const user = await getCurrentUser();

  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const dashboard = await getAccountDashboard(user);

  return Response.json({
    user,
    ...dashboard,
  });
}
