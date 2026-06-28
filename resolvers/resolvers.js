import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Post } from "../models/post.model.js";
import { Comment } from "../models/comment.model.js";
import { protect ,authorize } from "../middelware/auth.js";


const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET
  );
};

export const resolvers = {
  Query: {

    users: async () => await User.find(),
    user: async (_, args) => await User.findById(args.id),


    posts: async () => await Post.find(),
    myPosts: async (_, __, context) => {
      const user = protect(context.req);
      return await Post.find({ userId: new mongoose.Types.ObjectId(user.id) });
    },
    post: async (_, args) => await Post.findById(args.id),


    comments: async () => await Comment.find(),
    comment: async (_, args) => await Comment.findById(args.id),


    postsByUser: async (_, args) => {
      return await Post.find({ userId: args.userId });
    },

    commentsByPost: async (_, args) => {
      return await Comment.find({ postId: args.postId });
    },

    postByComment: async (_, args) => {
      const comment = await Comment.findById(args.commentId);
      if (!comment) return null;
      return await Post.findById(comment.postId);
    }
  },

  Mutation: {
  
    register: async (_, args) => {
      const hashedPassword = await bcrypt.hash(args.password, 10);

      const user = await User.create({
        name: args.name,
        email: args.email,
        password: hashedPassword
      });

      return {
        token: generateToken(user),
        user
      };
    },

    login: async (_, args) => {
      const user = await User.findOne({ email: args.email });

      if (!user) throw new Error("User not found");

      const isMatch = await bcrypt.compare(args.password, user.password);
      if (!isMatch) throw new Error("Wrong password");

      return {
        token: generateToken(user),
        user
      };
    },

   
    addUser: async (_, args) => {
      return await User.create(args);
    },

    updateUser: async (_, args) => {
      return await User.findByIdAndUpdate(args.id, args.user, { new: true });
    },

   deleteUser: async (_, args, context) => {
  const user = protect(context.req);

  authorize(user, ["admin"]); 

  await User.findByIdAndDelete(args.id);
  return "User deleted";
},


   addPost: async (_, args, context) => {
  const user = protect(context.req);

  if (!args.title || args.title.trim() === "") {
    throw new MyCustomError("Title is required", "EMPTY_TITLE");
  }

  const newPost = await Post.create({
    title: args.title,
    content: args.content,
    userId: user.id
  });

  return newPost;
},

   updatePost: async (_, args, context) => {
  const user = protect(context.req);

  const post = await Post.findById(args.id);

  if (
    post.userId.toString() !== user.id &&
    user.role !== "admin"
  ) {
    throw new Error("Not authorized");
  }

  post.title = args.post.title || post.title;
  post.content = args.post.content || post.content;

  await post.save();
  return post;
},

deletePost: async (_, args, context) => {
  const user = protect(context.req);

  const post = await Post.findById(args.id);

if (!post) {
    throw new Error("Post not found");
  }

  if (
    post.userId.toString() !== user.id &&
    user.role !== "admin"
  ) {
    throw new Error("Not authorized");
  }

  await Post.findByIdAndDelete(args.id);
  return "Post deleted";
},


    addComment: async (_, args) => {
      return await Comment.create({
        text: args.text,
        postId: args.postId
      });
    },

    updateComment: async (_, args) => {
      return await Comment.findByIdAndUpdate(
        args.id,
        args.comment,
        { new: true }
      );
    },

    deleteComment: async (_, args) => {
      await Comment.findByIdAndDelete(args.id);
      return "Comment deleted";
    }
  },


  User: {
    posts: async (parent) => {
      return await Post.find({ userId: parent._id });
    }
  },

  Post: {
    user: async (parent) => {
      return await User.findById(parent.userId);
    },
    comments: async (parent) => {
      return await Comment.find({ postId: parent._id });
    }
  },

  Comment: {
    post: async (parent) => {
      return await Post.findById(parent.postId);
    }
  }
};