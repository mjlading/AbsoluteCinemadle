import { placementResponse } from "@/lib/placement/handlers";

/** Records a finished daily (the server replays the moves to score it) and returns how everyone did that day. */
export function POST(request: Request) {
  return placementResponse(request);
}
