import { redirect } from "@sveltejs/kit"
import * as v from "valibot"
import { query } from "$app/server"
import { getLocals, handlePocketBaseQueryError } from "#/server/pb.ts"
import {
    ClientResponseError,
    type TiersResponse,
    type VideosResponse,
} from "#/utilities/pb/index.ts"

export const getTierPageData = query(
    v.pipe(v.string(), v.nonEmpty()),
    async (id) => {
        const locals = getLocals()
        if (!locals.loggedInUser) redirect(303, "/login")

        try {
            const tier: TiersResponse & {
                expand?: { videos: VideosResponse[] }
            } = await locals.pb.collection("tiers").getOne(id, {
                expand: "videos",
            })
            const isTierAccessed =
                id === locals.previewTierId
                || locals.loggedInUser.retainedTiers.includes(id)
                || locals.loggedInUser.invitedUsers.length >= tier.invites

            if (!isTierAccessed) {
                tier.expand?.videos.forEach((video) => {
                    video.file = ""
                })
            }

            return {
                loggedInUser: locals.loggedInUser,
                isTierAccessed,
                tier,
            }
        } catch (cause) {
            if (cause instanceof ClientResponseError) {
                handlePocketBaseQueryError(cause)
            }
            throw cause
        }
    },
)
