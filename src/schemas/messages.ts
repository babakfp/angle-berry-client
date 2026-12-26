import * as v from "valibot"

export const MessageSchema = v.object({
    messageContent: v.optional(v.pipe(v.string(), v.trim(), v.nonEmpty()), ""),
    messageIdToEdit: v.optional(
        v.union([v.literal(""), v.pipe(v.string(), v.nonEmpty())]),
        "",
    ),
    replyedMessageId: v.optional(
        v.union([v.literal(""), v.pipe(v.string(), v.nonEmpty())]),
        "",
    ),
})
