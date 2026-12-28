import { z } from "zod";
import { emailEvent, genderEnum, userRole, pagenationType } from "../enums/index.js";
import { messages } from "./messages.js";
const setMessage = ({ schema, message }) => {
  return z.unknown().transform((val, ctx) => {
    const result = schema.safeParse(val);
    if (!result.success) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return result.data;
  });
};
export const fieldSchema = (lang = "en") => ({
  id: setMessage({
    schema: z.string().regex(/^[0-9a-fA-F]{24}$/),
    message: messages.id[lang],
  }),
  email: setMessage({
    schema: z.email().min(7).includes("@"),
    message: messages.email[lang],
  }),
  password: setMessage({
    schema: z
      .string()
      .min(8)
      .max(20)
      .regex(/[a-z0-9]/),
    message: messages.password[lang],
  }),
  userName: setMessage({
    schema: z.string().min(7).max(30).includes(" "),
    message: messages.userName[lang],
  }),
  phone: setMessage({ schema: z.e164(), message: messages.phone[lang] }),
  gender: setMessage({
    schema: z.enum(genderEnum),
    message: messages.gender[lang],
  }),
  role: setMessage({
    schema: z.enum(userRole),
    message: messages.role[lang],
  }),
  otp: setMessage({
    schema: z.string(),
    message: messages.otp[lang],
  }),
  subject: setMessage({
    schema: z.enum(emailEvent),
    message: messages.subject[lang],
  }),
  fieldname: setMessage({
    schema: z.string(),
    message: messages.file[lang],
  }),
  originalname: setMessage({
    schema: z.string(),
    message: messages.file[lang],
  }),
  encoding: setMessage({
    schema: z.string(),
    message: messages.file[lang],
  }),
  mimetype: setMessage({
    schema: z.string(),
    message: messages.file[lang],
  }),
  size: setMessage({
    schema: z.number(),
    message: messages.file[lang],
  }),

  buffer: setMessage({
    schema: z.instanceof(Buffer),
    message: messages.file[lang],
  }),

  content: setMessage({
    schema: z.string().min(5).max(1000),
    message: messages.content[lang]
  }),
  limit: setMessage({
    schema: z.coerce.number().default(10),
    message: messages.limit[lang]
  }),
  page: setMessage({
    schema: z.coerce.number().default(1),
    message: messages.page[lang],
  }),
  pagenationType: setMessage({
    schema: z.coerce.number().pipe(z.enum(pagenationType)).default(pagenationType.ALL),
    message: messages.pagenationType[lang],
  }),
})

export const file = (lang) => {
  return z.strictObject({
    fieldname: fieldSchema(lang).fieldname,
    originalname: fieldSchema(lang).originalname,
    encoding: fieldSchema(lang).encoding,
    mimetype: fieldSchema(lang).mimetype,
    size: fieldSchema(lang).size,
    buffer: fieldSchema(lang).buffer.optional(),
    destination: z.string().optional(),
    filename: z.string().optional(),
    path: z.string().optional(),
  })
}