import { NextResponse } from "next/server";
import { DAILIES } from "@/lib/data";

export function GET() {
  return NextResponse.json(DAILIES);
}
