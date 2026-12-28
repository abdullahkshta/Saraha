import { Router } from "express";
import * as ms from "./message.service.js";
import {
  responses as re,
  auth,
  optionalAuth,
  tokenType,
  normalizeId,
  authoriz,
  validation,
  uploadefilesByArrayMD,
} from "../../common/index.js";
import { createMessage, getMessages, deleteMessage } from "./vaidation.js";
export const messageRouter = Router({
  caseSensitive: true,
  strict: true,
  mergeParams: true,
});
messageRouter.post("/createMessage", await optionalAuth(tokenType.ACC), uploadefilesByArrayMD({ maxCount: 2, fieldName: "attachments" }), validation(createMessage),
  async (req, res, next) => {
    try {
      let senderId;
      if (req.user) senderId = req.user._id.toString()
      console.log()
      const extentions = req.fileData;
      const buffers = req.files;
      const message = await ms.createMessage({ extentions, buffers, senderId, body: req.body })
      return re.actionDone(res, "", message);
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);
messageRouter.delete("/:messageId", await auth(tokenType.ACC), validation(deleteMessage), async (req, res, next) => {
  console.log({ messageId: req.validate.params.messageId, userId: req.user._id.toString() })
  try {
    const data = await ms.deleteMessage({ messageId: req.validate.params.messageId, userId: req.user._id.toString() })
    return re.actionDone(res, data);
  } catch (err) {
    return re.serverError(res, err);
  }
});
messageRouter.get("/", await auth(tokenType.ACC), validation(getMessages), async (req, res, next) => {
  try {
    const data = await ms.getMessages({ query: req.validate.query, userId: req.user._id.toString() })
    return re.fetched(res, data);
  } catch (err) {
    return re.serverError(res, err);
  }
});
