import { NextResponse } from "next/server";
import { getServerSupabaseClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const revalidate = 0;

/**
 * Keep-alive ping for the Supabase free plan.
 * Supabase pauses free projects after ~7 days without database activity,
 * which breaks order creation at checkout. A Vercel cron (vercel.json)
 * calls this route daily and runs one tiny read query so the project
 * always counts as active.
 */
export async function GET() {
  const supabase = getServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });
  }

  const { error } = await supabase.from("orders").select("id").limit(1);
  if (error) {
    console.error("Supabase keep-alive ping failed:", error.message);
    return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
  }

  return NextResponse.json({ ok: true, pingedAt: new Date().toISOString() });
}
