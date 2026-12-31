import { defineEnvVars } from "@sveltejs/kit/env"
import * as v from "valibot"

export const variables = defineEnvVars({
    PUBLIC_PB_URL: {
        public: true,
        static: true,
        schema: v.pipe(v.string(), v.url(), v.nonEmpty()),
    },
})
