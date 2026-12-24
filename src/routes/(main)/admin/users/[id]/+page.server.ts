import { error, fail, redirect } from "@sveltejs/kit"
import { valibot } from "sveltekit-superforms/adapters"
import { setError, superValidate } from "sveltekit-superforms/server"
import { UserSchema } from "#/schemas/users.ts"
import { isUserACreatedBeforeUserB } from "#/utilities/isUserACreatedBeforeUserB.ts"
import {
    ClientResponseError,
    pbHandleClientResponseError,
    pbHandleFormActionError,
} from "#/utilities/pb/index.ts"
import type { Actions, PageServerLoad } from "./$types"

export const load: PageServerLoad = async ({ locals, params }) => {
    if (!locals.loggedInUser) redirect(303, "/login")
    if (!locals.loggedInUser.isAdmin)
        error(401, "You are not authorized to see this page!")

    const form = await superValidate(valibot(UserSchema))

    try {
        const targetUser = await locals.pb.collection("users").getOne(params.id)
        return { form, targetUser }
    } catch (e) {
        if (e instanceof ClientResponseError) {
            pbHandleClientResponseError(e)
        }
        throw e
    }
}

export const actions = {
    default: async ({ locals, request, params }) => {
        if (!locals.loggedInUser) redirect(303, "/login")
        if (!locals.loggedInUser.isAdmin)
            error(401, "You are not authorized to perform this action!")

        const form = await superValidate(request, valibot(UserSchema))

        if (!form.valid) {
            return fail(400, { form })
        }

        const targetUser = await locals.pb.collection("users").getOne(params.id)

        if (
            locals.loggedInUser.id !== targetUser.id
            && targetUser.isAdmin
            && !isUserACreatedBeforeUserB(locals.loggedInUser, targetUser)
        ) {
            return setError(
                form,
                "You cannot modify the data of a super admin account.",
            )
        }

        // Is admin role changed?
        if (form.data.isAdmin !== targetUser.isAdmin) {
            // Is the logged-in user is the same as the user being edited?
            if (locals.loggedInUser.id === targetUser.id) {
                return setError(
                    form,
                    "isAdmin",
                    "You cannot modify your own admin role.",
                )
            }
        }

        try {
            await locals.pb.collection("users").update(params.id, form.data)
        } catch (e) {
            return pbHandleFormActionError(e, form)
        }

        redirect(303, "/admin/users")
    },
} satisfies Actions
