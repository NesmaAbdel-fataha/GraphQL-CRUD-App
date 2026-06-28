export const typeDefs = `#graphql
type User {
  id: ID
  name: String
  email: String
  posts: [Post]
}

type Post {
  id: ID
  title: String
  content: String
  user: User
  comments: [Comment]
}

type Comment {
  id: ID
  text: String
  post: Post
}

type Query {
  users: [User]
  user(id: ID): User

  posts: [Post]
  myPosts: [Post]
  post(id: ID): Post

  comments: [Comment]
  comment(id: ID): Comment

  postsByUser(userId: ID!): [Post]
  commentsByPost(postId: ID!): [Comment]
  postByComment(commentId: ID!): Post
}

type Auth {
  token: String
  user: User
}

type Mutation {
  register(name: String!, email: String!, password: String!): Auth
  login(email: String!, password: String!): Auth
  addUser(name: String, email: String): User
  addPost(title: String, content: String, userId: ID): Post
  addComment(text: String, postId: ID): Comment
  updateUser(id: ID!, user: UpdateUserInput): User
  updatePost(id: ID!, post: UpdatePostInput): Post
  updateComment(id: ID!, comment: UpdateCommentInput): Comment
  deleteUser(id: ID!): String
  deletePost(id: ID!): String
  deleteComment(id: ID!): String
}

input UpdateUserInput {
  name: String
  email: String
}

input UpdatePostInput {
  title: String
  content: String
}

input UpdateCommentInput {
  text: String
}
`;