import * as v from "valibot"

export const RegisterSchema = v.object({
    inviterId: v.union([v.literal(""), v.pipe(v.string(), v.nonEmpty())]),
    username: v.optional(
        v.pipe(
            v.string(),
            v.trim(),
            v.minLength(4),
            v.maxLength(12),
            v.regex(/^[a-z]+$/, "Only lowercase Latin letters are allowed"),
        ),
        "",
    ),
    _password: v.optional(
        v.pipe(v.string(), v.minLength(8), v.maxLength(32)),
        "",
    ),
})

export const LoginSchema = v.object({
    username: RegisterSchema.entries.username,
    _password: v.optional(
        v.pipe(v.string(), v.nonEmpty(), v.maxLength(256)),
        "",
    ),
})
