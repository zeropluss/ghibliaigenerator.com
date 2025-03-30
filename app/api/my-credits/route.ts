import { respData, respErr } from "@/lib/resp";
import { getUserUuid } from "@/services/user";
import { getUserCredits } from "@/services/credit";

export const runtime = "edge";

export async function GET(req: Request) {
    const user_uuid = await getUserUuid();
    if (!user_uuid) {
        return respErr("no auth");
    }

    const credits = await getUserCredits(user_uuid);
    return respData(credits);
}