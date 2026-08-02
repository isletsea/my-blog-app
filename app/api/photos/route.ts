import { NextResponse } from "next/server";
import { PHOTOS } from "@/lib/data";

export function GET() {
  return NextResponse.json(PHOTOS);
}
