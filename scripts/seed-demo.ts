import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ownerEmail = process.env.DEMO_OWNER_EMAIL;
const payoutMsisdn = process.env.DEMO_PAYOUT_MSISDN;

if (!url || !key || !ownerEmail || !payoutMsisdn) {
  throw new Error(
    "Set Supabase URL, service role key, DEMO_OWNER_EMAIL and DEMO_PAYOUT_MSISDN.",
  );
}

if (!/^\+?256\d{9}$/.test(payoutMsisdn)) {
  throw new Error("DEMO_PAYOUT_MSISDN must be a valid Uganda number in 256XXXXXXXXX format.");
}

const normalizedOwnerEmail = ownerEmail.trim().toLowerCase();
const normalizedPayoutMsisdn = payoutMsisdn.replace(/^\+/, "");
const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data, error } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (error) throw error;

  const owner = data.users.find(
    (user) => user.email?.toLowerCase() === normalizedOwnerEmail,
  );

  if (!owner) {
    throw new Error("Create the demo owner in Supabase Auth first.");
  }

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .upsert(
      {
        slug: "intelgram-demo-duka",
        name: "IntelGram Demo Duka",
        payout_msisdn: normalizedPayoutMsisdn,
        fulfilment_rule:
          "Pay the exact amount shown, then collect your order from the shop.",
      },
      { onConflict: "slug" },
    )
    .select("id")
    .single();

  if (businessError) throw businessError;

  const { error: staffError } = await supabase.from("staff").upsert(
    {
      user_id: owner.id,
      business_id: business.id,
      role: "owner",
    },
    { onConflict: "user_id,business_id" },
  );

  if (staffError) throw staffError;

  process.stdout.write("Demo shop and owner membership seeded.\\n");
}

main().catch((error: unknown) => {
  process.stderr.write(
    error instanceof Error ? error.message : "Demo seed failed.",
  );
  process.stderr.write("\\n");
  process.exitCode = 1;
});
