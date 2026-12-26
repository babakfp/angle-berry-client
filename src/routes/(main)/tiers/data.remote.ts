import { redirect } from "@sveltejs/kit"
import { query } from "$app/server"
import { getLocals } from "#/server/pb.ts"

export const redirectTierIndex = query(() => {
    if (!getLocals().loggedInUser) redirect(303, "/login")
    redirect(303, "/")
})
