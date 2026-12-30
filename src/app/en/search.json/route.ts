import { searchIndex } from "@/core/content/search";

export const dynamic = "force-static";

export function GET() {
  return Response.json(searchIndex("en"));
}
