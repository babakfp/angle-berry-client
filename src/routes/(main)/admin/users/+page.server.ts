import { error, redirect } from "@sveltejs/kit"
import {
    ClientResponseError,
    pbHandleClientResponseError,
} from "#/utilities/pb/index.ts"
import type { PageServerLoad } from "./$types"

export const load: PageServerLoad = async ({ locals }) => {
    if (!locals.loggedInUser) redirect(303, "/login")
    if (!locals.loggedInUser.isAdmin)
        error(401, "You are not authorized to see this page!")

    try {
        const users = await locals.pb.collection("users").getFullList()
        return { users }
    } catch (e) {
        if (e instanceof ClientResponseError) {
            pbHandleClientResponseError(e)
        }
        throw e
    }
}
