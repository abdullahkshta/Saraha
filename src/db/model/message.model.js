
import { mongoose } from "mongoose"
import { Schema } from "mongoose"
const messageSchema = new Schema({
       receiverId: {
              type: Schema.Types.ObjectId,
              ref: "User",
              required: true,
       },
       senderId: { type: Schema.Types.ObjectId, },
       content: {
              type: String,
              minLength: 5,
              maxLength: 1000,
       },
       attachments: {
              type: [String],
              required: function () {
                     return !this.content?.length;
              },
       }

}, {
       timestamp: true,
       autoIndex: true,
       strict: true,
       strictQuery: true,
       toJSON: {
              virtual: true,
       },
       toObject: {
              virtual: true
       }
})
export const messageModel = mongoose.model("Message", messageSchema);
