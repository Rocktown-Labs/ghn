export interface MailEnv {
  DB: D1Database;
  EMAIL_ACCOUNT_ID: string;
  EMAIL_TOKEN: string;
  EMAIL_FROM: string;
}
const messages: Record<string, string> = {
  completed:
    "Your order is complete. Thanks for choosing Glowing House Numbers.",
  pending: "Payment received. Your order is in the print queue.",
  printing: "We’ve started printing your order.",
  shipped: "Your shipping label is ready. Tracking may take time to appear.",
};
export const scheduled = async (_event: unknown, env: MailEnv) => {
  const db = env.DB;
  await db
    .prepare("DELETE FROM checkouts WHERE expires < ?")
    .bind(Date.now())
    .run();
  if (!env.EMAIL_ACCOUNT_ID || !env.EMAIL_TOKEN || !env.EMAIL_FROM) {
    return;
  }
  const jobs = await db
    .prepare(`UPDATE order_mail SET available=unixepoch()+300, attempts=attempts+1
 WHERE id IN (SELECT m.id FROM order_mail m WHERE available<=unixepoch() AND attempts<8
 AND NOT EXISTS (SELECT 1 FROM order_mail earlier WHERE earlier.order_id=m.order_id AND earlier.rowid<m.rowid AND earlier.attempts<8)
 ORDER BY m.rowid LIMIT 20) RETURNING id,order_id,status`)
    .all<{ id: string; order_id: string; status: string }>();
  await Promise.all(
    jobs.results.map(async (job) => {
      try {
        const order = await db
          .prepare("SELECT email,tracking_number FROM orders WHERE id=?")
          .bind(job.order_id)
          .first<{ email: string; tracking_number: string | null }>();
        if (!order) {
          return;
        }
        const response = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${
            env.EMAIL_ACCOUNT_ID
          }/email/sending/send`,
          {
            body: JSON.stringify({
              from: env.EMAIL_FROM,
              subject: `Glowing House Numbers · ${job.order_id}`,
              text: [
                messages[job.status],
                `Order ${job.order_id}`,
                job.status === "shipped" && order.tracking_number
                  ? `Tracking number ${order.tracking_number}`
                  : "",
              ].join("\n"),
              to: order.email,
            }),
            headers: {
              Authorization: `Bearer ${env.EMAIL_TOKEN}`,
              "Content-Type": "application/json",
            },
            method: "POST",
          }
        );
        const result = (await response.json()) as {
          success: boolean;
          result?: { permanent_bounces?: string[] };
        };
        if (
          !response.ok ||
          !result.success ||
          result.result?.permanent_bounces?.length
        ) {
          throw new Error("Request failed");
        }
        await db
          .prepare("DELETE FROM order_mail WHERE id=?")
          .bind(job.id)
          .run();
      } catch {
        console.error("Order email failed", job.id);
      }
    })
  );
};
