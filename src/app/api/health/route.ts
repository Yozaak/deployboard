import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { ensureSeedData } from "@/lib/seed";

export async function GET() {
  try {
    await ensureSeedData();
    await sql("select 1 as ok");
    return NextResponse.json({
      status: "ok",
      service: "deployboard",
      time: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ status: "error" }, { status: 503 });
  }
}