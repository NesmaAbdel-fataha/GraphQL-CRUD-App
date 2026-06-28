import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  text: String,
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post"
  }
});

export const Comment = mongoose.model("Comment", commentSchema);