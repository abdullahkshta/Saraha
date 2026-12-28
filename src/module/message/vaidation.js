import { z } from "zod";
import { fieldSchema, file } from "../../common/index.js";

export const createMessage = (lang) =>
  z.object({
    body: z.strictObject({
      receiverId: fieldSchema(lang).id,
      senderId: fieldSchema(lang).id.optional(), content: fieldSchema(lang).content.optional()
    }),
    files: z.array(file(lang)).optional()
  }).superRefine(({ body, files }, ctx) => {
    if (files.length < 1 && !body.content) {
      ctx.addIssue({ code: "custom", message: "Can't send Empty message", path: ["body", "content"] })
    }
  })
export const getMessages = (lang) =>
  z.object({
    query: z.strictObject({
      limit: fieldSchema(lang).limit.optional(),
      page: fieldSchema(lang).page.optional(),
      type: fieldSchema(lang).pagenationType.optional()
    })
  }
  )
export const deleteMessage = (lang) => z.object({
  params: z.strictObject({
    messageId: fieldSchema(lang).id
  })
})