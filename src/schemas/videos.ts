import * as v from "valibot"
import { files } from "#/utilities/schema/files.js"

export const ALLOWED_VIDEO_FORMATS = ["mp4", "avi", "mkv"]
export const ALLOWED_VIDEO_MAX_SIZE_LIMIT_IN_BYTES = 1_000_000_000

export const UploadVideosSchema = v.object({
    videos: files({
        formats: ALLOWED_VIDEO_FORMATS,
        size: {
            max: ALLOWED_VIDEO_MAX_SIZE_LIMIT_IN_BYTES,
        },
    }),
})

export const DeleteVideosSchema = v.object({
    videos: v.optional(v.pipe(v.array(v.string()), v.maxLength(100)), []),
})
