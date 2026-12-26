import { redirect } from "@sveltejs/kit"
import { form } from "$app/server"
import { LoginSchema } from "#/schemas/auth.ts"
import { getLocals, handlePocketBaseFormError } from "#/server/pb.ts"

export const login = form(LoginSchema, async (data) => {
    const locals = getLocals()
    if (locals.loggedInUser) redirect(303, "/")

    try {
        await locals.pb
            .collection("users")
            .authWithPassword(data.username, data._password)
    } catch (cause) {
        handlePocketBaseFormError(cause)
    }

    if (locals.previewTierId) {
        redirect(303, `/tiers/${locals.previewTierId}`)
    }
    redirect(303, "/")
})
