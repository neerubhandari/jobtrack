import "server-only";

import { db } from "@/lib/db";
import { DEMO_EMAIL_SUFFIX, isExpiredDemo } from "@/lib/demo";
import { createAdminClient } from "@/lib/supabase/admin";

const PAGE_SIZE = 1000;
// Keeps one run within the function time limit. The rest go next time.
const MAX_PER_RUN = 200;

export async function deleteExpiredDemos(now = new Date()) {
  const { auth } = createAdminClient();

  // Collect first: deleting while paging would skip users.
  const expired: string[] = [];
  for (let page = 1; expired.length < MAX_PER_RUN; page++) {
    const { data, error } = await auth.admin.listUsers({
      page,
      perPage: PAGE_SIZE,
    });
    if (error) throw error;
    for (const user of data.users) {
      if (isExpiredDemo(user, now)) expired.push(user.id);
    }
    if (data.users.length < PAGE_SIZE) break;
  }

  const batch = expired.slice(0, MAX_PER_RUN);
  for (const id of batch) {
    // App data first, so a failure leaves the auth user to be retried. The
    // email filter is a second guard against touching a real account.
    await db.user.deleteMany({
      where: { id, email: { endsWith: DEMO_EMAIL_SUFFIX } },
    });
    const { error } = await auth.admin.deleteUser(id);
    if (error) throw error;
  }
  return batch.length;
}
