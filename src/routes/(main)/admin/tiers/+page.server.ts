import { error, fail, redirect } from "@sveltejs/kit"
import { valibot } from "sveltekit-superforms/adapters"
import { superValidate } from "sveltekit-superforms/server"
import { DeleteMultipleTiersSchema } from "#/schemas/tiers.ts"
import {
    ClientResponseError,
    pbHandleClientResponseError,
    pbHandleFormActionError,
} from "#/utilities/pb/index.ts"
import type { Actions, PageServerLoad } from "./$types"

export const load: PageServerLoad = async ({ locals }) => {
    if (!locals.loggedInUser) redirect(303, "/login")
    if (!locals.loggedInUser.isAdmin)
        error(401, "You are not authorized to see this page!")

    const form = await superValidate(valibot(DeleteMultipleTiersSchema))

    try {
        const [tiers, users] = await Promise.all([
            locals.pb
                .collection("tiers")
                .getFullList({ requestKey: "tiers-get-full-list" }),
            locals.pb.collection("users").getFullList(),
        ])
        return { form, tiers, users }
    } catch (e) {
        if (e instanceof ClientResponseError) {
            pbHandleClientResponseError(e)
        }
        throw e
    }
}

export const actions = {
    delete: async ({ locals, request }) => {
        if (!locals.loggedInUser) redirect(303, "/login")
        if (!locals.loggedInUser.isAdmin)
            error(401, "You are not authorized to perform this action!")

        const form = await superValidate(
            request,
            valibot(DeleteMultipleTiersSchema),
        )

        if (!form.valid) {
            return fail(400, { form })
        }

        try {
            await Promise.all(
                form.data.tierIds.map((id) =>
                    locals.pb.collection("tiers").delete(id),
                ),
            )
        } catch (e) {
            return pbHandleFormActionError(e, form)
        }
    },
} satisfies Actions
