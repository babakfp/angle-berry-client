import * as v from "valibot"

export const UserSchema = v.object({
    isAdmin: v.optional(v.boolean(), false),
    retainedTiers: v.optional(v.array(v.string()), []),
})

export const UpdateUserSchema = v.object({
    ...UserSchema.entries,
    userId: v.string(),
})
