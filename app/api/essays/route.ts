import { NextResponse } from "next/server";
import { ESSAYS } from "@/lib/data";

export function GET() {
  return NextResponse.json(ESSAYS);
}
