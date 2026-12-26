import { error } from "@sveltejs/kit"
import { form } from "$app/server"
import { MessageSchema } from "#/schemas/messages.ts"
import { handlePocketBaseFormError, requireUser } from "#/server/pb.ts"

export const sendMessage = form(MessageSchema, async (data) => {
    const locals = requireUser()
    const content = data.messageContent.replace(/(?:\r\n|\r|\n)/g, "<br>")

    try {
        if (!data.messageIdToEdit) {
            await locals.pb.collection("messages").create({
                content,
                user: locals.loggedInUser.id,
                repliedTo: data.replyedMessageId || undefined,
            })
        } else {
            const message = await locals.pb
                .collection("messages")
                .getOne(data.messageIdToEdit)

            if (message.user !== locals.loggedInUser.id) {
                error(403, "You cannot edit another user's message.")
            }

            await locals.pb
                .collection("messages")
                .update(data.messageIdToEdit, { content })
        }
    } catch (cause) {
        handlePocketBaseFormError(cause)
    }

    return { success: true }
})
