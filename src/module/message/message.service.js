import { fn } from "../repos/base.repos.js";
import { userModel, messageModel } from "../../db/index.js";
import { normalizeId, pagenationType } from "../../common/index.js";
import fs from "node:fs";
const model = messageModel;

export const createMessage = async ({
  extentions,
  buffers,
  senderId = undefined,
  body
}) => {
  const { receiverId, content } = body;
  if (senderId && senderId == receiverId) throw new Error("Can't send Message for yourself ")
  const receiver = await fn.findOne({ model: userModel, filter: { _id: normalizeId(receiverId) } })
  if (!receiver) throw new Error("receiver Not found")
  const fullPath = []
  if (extentions.length > 0) {
    if (extentions.length != buffers.length)
      throw new Error("there is something in the files length");
    let counter = 0;
    for (const { ext } of extentions) {
      const path = `./uploads/users/${receiverId}/receiveded-images/`;
      if (!fs.existsSync(path)) {
        fs.mkdirSync(path, { recursive: true });
      }
      const filePath = path + Date.now().toString() + "." + ext;
      fullPath.push(filePath);
      await fs.promises.writeFile(filePath, buffers[counter].buffer);
      counter++;
    }
  }
  if (fullPath.length < 1 && !content) throw new Error("Can't Not send Empty message")
  const message = await fn.create({
    model, data: {
      receiverId,
      ... (senderId ? { senderId } : {}),
      ... (content ? { content } : {}),
      ...(fullPath?.length ? { attachments: fullPath } : {}),

    }
  })
  return message

};
export const getMessages = async ({ query, userId }) => {
  const { limit, type, page } = query
  let where;
  switch (type) {
    case pagenationType.RECEIVER: {
      where = { receiverId: userId }; break;
    }
    case pagenationType.SENDER: {
      where = { senderId: userId }; break;
    }
    default: {
      where = { $or: [{ senderId: userId }, { receiverId: userId }] }; break;
    }
  }
  return await fn.pagination({ model, where, limit, page })


}
export const deleteMessage = async ({ userId, messageId }) => {
  console.log({ userId, messageId })
  const message = await fn.findAndDelete({
    model, filter: {
      _id: normalizeId(messageId),
      receiverId: userId,

    }
  })
  if (!message) throw new Error("message not found")
  return message
}
