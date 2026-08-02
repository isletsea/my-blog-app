import { NextResponse } from "next/server";
import { GUESTBOOK_MESSAGES } from "@/lib/data";

export function GET() {
  return NextResponse.json(GUESTBOOK_MESSAGES);
}
