import { fail, redirect } from "@sveltejs/kit"
import { valibot } from "sveltekit-superforms/adapters"
import { superValidate } from "sveltekit-superforms/server"
import { MessageSchema } from "#/schemas/messages.ts"
import { pbHandleFormActionError } from "#/utilities/pb/helpers.ts"
import type { Actions } from "./$types"

export const actions = {
    default: async ({ locals, request }) => {
        if (!locals.loggedInUser) redirect(303, "/login")

        const form = await superValidate(request, valibot(MessageSchema))

        if (!form.valid) {
            return fail(400, { form })
        }

        form.data.messageContent = form.data.messageContent.replace(
            /(?:\r\n|\r|\n)/g,
            "<br>",
        )

        try {
            if (!form.data.messageIdToEdit) {
                await locals.pb.collection("messages").create({
                    content: form.data.messageContent,
                    user: locals.loggedInUser.id,
                    repliedTo: form.data.replyedMessageId,
                })
            } else {
                await locals.pb
                    .collection("messages")
                    .update(form.data.messageIdToEdit, {
                        content: form.data.messageContent,
                    })
            }
        } catch (e) {
            return pbHandleFormActionError(e, form)
        }
    },
} satisfies Actions
