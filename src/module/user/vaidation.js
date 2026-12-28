import { z } from "zod";
import { fieldSchema, file } from "../../common/index.js";

export const IdSchema = (lang) =>
  z.object({
    query: z.strictObject({
      id: fieldSchema(lang).id,
    }),
  });
export const uploadImages = (lang) =>
  z.object({
    files: z.array(file(lang)).optional()
  });