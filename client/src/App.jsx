import { useEffect, useMemo, useState } from "react";
import { gql, useMutation, useQuery } from "@apollo/client";

const GET_MY_POSTS = gql`
  query GetMyPosts {
    myPosts {
      id
      title
      content
      user {
        id
        name
      }
      comments {
        id
        text
      }
    }
  }
`;

const REGISTER = gql`
  mutation Register($name: String!, $email: String!, $password: String!) {
    register(name: $name, email: $email, password: $password) {
      token
      user {
        id
        name
        email
      }
    }
  }
`;

const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        name
        email
      }
    }
  }
`;

const ADD_POST = gql`
  mutation AddPost($title: String!, $content: String!) {
    addPost(title: $title, content: $content) {
      id
      title
      content
      user {
        id
        name
      }
      comments {
        id
        text
      }
    }
  }
`;

const UPDATE_POST = gql`
  mutation UpdatePost($id: ID!, $post: UpdatePostInput) {
    updatePost(id: $id, post: $post) {
      id
      title
      content
    }
  }
`;

const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id)
  }
`;

const ADD_COMMENT = gql`
  mutation AddComment($text: String!, $postId: ID!) {
    addComment(text: $text, postId: $postId) {
      id
      text
      post {
        id
      }
    }
  }
`;

const UPDATE_COMMENT = gql`
  mutation UpdateComment($id: ID!, $comment: UpdateCommentInput) {
    updateComment(id: $id, comment: $comment) {
      id
      text
    }
  }
`;

const DELETE_COMMENT = gql`
  mutation DeleteComment($id: ID!) {
    deleteComment(id: $id)
  }
`;

function App() {
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [editPostTitle, setEditPostTitle] = useState("");
  const [editPostContent, setEditPostContent] = useState("");
  const [createTitle, setCreateTitle] = useState("");
  const [createContent, setCreateContent] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const { loading, error, data, refetch } = useQuery(GET_MY_POSTS, {
    skip: !currentUser
  });
  const [register] = useMutation(REGISTER, {
    onCompleted: (result) => {
      const { token, user } = result.register;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setCurrentUser(user);
      setAuthError("");
      setAuthEmail("");
      setAuthPassword("");
      setAuthName("");
    },
    onError: (mutationError) => {
      setAuthError(mutationError.message);
    }
  });

  const [login] = useMutation(LOGIN, {
    onCompleted: (result) => {
      const { token, user } = result.login;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setCurrentUser(user);
      setAuthError("");
      setAuthEmail("");
      setAuthPassword("");
    },
    onError: (mutationError) => {
      setAuthError(mutationError.message);
    }
  });

  const [addPost, { loading: addingPost }] = useMutation(ADD_POST, {
    onCompleted: (result) => {
      refetch();
      setCreateTitle("");
      setCreateContent("");
      setSelectedPostId(result.addPost.id);
    }
  });

  const [updatePost, { loading: updatingPost }] = useMutation(UPDATE_POST, {
    onCompleted: () => refetch()
  });

  const [deletePost] = useMutation(DELETE_POST, {
    onCompleted: () => {
      refetch();
      setSelectedPostId(null);
    }
  });

  const [addComment, { loading: addingComment }] = useMutation(ADD_COMMENT, {
    onCompleted: () => {
      setCommentText("");
      refetch();
    }
  });

  const [updateComment] = useMutation(UPDATE_COMMENT, {
    onCompleted: () => refetch()
  });

  const [deleteComment] = useMutation(DELETE_COMMENT, {
    onCompleted: () => refetch()
  });

  const selectedPost = useMemo(
    () => data?.myPosts?.find((post) => post.id === selectedPostId) || null,
    [data, selectedPostId]
  );

  useEffect(() => {
    if (selectedPost) {
      setEditPostTitle(selectedPost.title);
      setEditPostContent(selectedPost.content);
    }
  }, [selectedPost]);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    if (authMode === "login") {
      await login({ variables: { email: authEmail, password: authPassword } });
    } else {
      await register({ variables: { name: authName, email: authEmail, password: authPassword } });
    }
  };

  const handleCreatePost = async (event) => {
    event.preventDefault();
    if (!createTitle.trim() || !createContent.trim()) return;
    await addPost({ variables: { title: createTitle, content: createContent } });
  };

  const handleUpdatePost = async (event) => {
    event.preventDefault();
    if (!selectedPost) return;
    await updatePost({ variables: { id: selectedPost.id, post: { title: editPostTitle, content: editPostContent } } });
  };

  const handleDeletePost = async () => {
    if (!selectedPost) return;
    await deletePost({ variables: { id: selectedPost.id } });
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!selectedPost || !commentText.trim()) return;
    await addComment({ variables: { text: commentText, postId: selectedPost.id } });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
    setSelectedPostId(null);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>GraphQL CRUD App</h1>
       
        {currentUser ? (
          <div className="auth-status">
            <span>Signed in as <strong>{currentUser.name}</strong></span>
            <button type="button" className="secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : null}
      </header>

      <main className="content">
        <section className="panel auth-panel">
          <h2>{currentUser ? "Create Post" : authMode === "login" ? "Login" : "Register"}</h2>

          {currentUser ? (
            <form onSubmit={handleCreatePost} className="create-form">
              <label>
                Title
                <input value={createTitle} onChange={(event) => setCreateTitle(event.target.value)} placeholder="Post title" />
              </label>
              <label>
                Content
                <textarea value={createContent} onChange={(event) => setCreateContent(event.target.value)} placeholder="Post content" />
              </label>
              <button type="submit" disabled={addingPost || !createTitle.trim() || !createContent.trim()}>
                {addingPost ? "Creating…" : "Create Post"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAuthSubmit} className="auth-form">
              {authMode === "register" && (
                <label>
                  Name
                  <input value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Your name" />
                </label>
              )}
              <label>
                Email
                <input value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="Email" />
              </label>
              <label>
                Password
                <input type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="Password" />
              </label>
              {authError && <p className="error">{authError}</p>}
              <button type="submit">{authMode === "login" ? "Login" : "Register"}</button>
              <button type="button" className="secondary" onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>
                Switch to {authMode === "login" ? "Register" : "Login"}
              </button>
            </form>
          )}
        </section>

        <section className="panel">
          <h2>Posts</h2>

          {currentUser && loading && <p>Loading posts…</p>}
          {!currentUser && <p>Please login or register to see your posts.</p>}
          {error && <p className="error">Error: {error.message}</p>}

          <ul className="post-list">
            {data?.myPosts?.map((post) => (
              <li key={post.id} className={`post-card ${selectedPostId === post.id ? "selected" : ""}`}>
                <button type="button" onClick={() => setSelectedPostId(post.id)}>
                  <h3>{post.title}</h3>
                </button>
                <p>{post.content}</p>
                <p className="meta">Author: {post.user?.name || "Unknown"}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel detail-panel">
          <h2>Post detail</h2>
          {selectedPost ? (
            <>
              <div className="post-detail">
                <h3>{selectedPost.title}</h3>
                <p>{selectedPost.content}</p>
                <p className="meta">Author: {selectedPost.user?.name || "Unknown"}</p>
              </div>

              <form onSubmit={handleUpdatePost} className="edit-form">
                <h3>Edit post</h3>
                <label>
                  Title
                  <input value={editPostTitle} onChange={(event) => setEditPostTitle(event.target.value)} />
                </label>
                <label>
                  Content
                  <textarea value={editPostContent} onChange={(event) => setEditPostContent(event.target.value)} />
                </label>
                <div className="actions-row">
                  <button type="submit" disabled={updatingPost || !editPostTitle.trim() || !editPostContent.trim()}>
                    {updatingPost ? "Updating…" : "Update Post"}
                  </button>
                  <button type="button" className="secondary" onClick={handleDeletePost}>
                    Delete Post
                  </button>
                </div>
              </form>

              <div className="comments">
                <h3>Comments</h3>
                {selectedPost.comments.length > 0 ? (
                  <ul>
                    {selectedPost.comments.map((comment) => (
                      <li key={comment.id} className="comment-item">
                        <span>{comment.text}</span>
                        <div className="comment-actions">
                          <button type="button" onClick={async () => {
                            const newText = prompt("Edit comment", comment.text);
                            if (newText?.trim()) {
                              await updateComment({ variables: { id: comment.id, comment: { text: newText } } });
                            }
                          }}>
                            Edit
                          </button>
                          <button type="button" className="secondary" onClick={async () => {
                            if (confirm("Delete this comment?")) {
                              await deleteComment({ variables: { id: comment.id } });
                            }
                          }}>
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No comments yet.</p>
                )}
              </div>

              <form className="comment-form" onSubmit={handleAddComment}>
                <label htmlFor="commentText">Add comment:</label>
                <textarea
                  id="commentText"
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  placeholder="Write a comment"
                />
                <button type="submit" disabled={addingComment || !commentText.trim()}>
                  {addingComment ? "Posting…" : "Post comment"}
                </button>
              </form>
            </>
          ) : (
            <p>Select a post to view details and manage comments.</p>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
