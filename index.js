import dotenv from "dotenv";
dotenv.config();
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { typeDefs } from "./schema/typeDefs.js";
import { resolvers } from "./resolvers/resolvers.js";
import { connectDB } from "./config/db.js";

await connectDB();


const server = new ApolloServer({
    typeDefs,
    resolvers
});

const port = process.env.PORT || 4000;
const { url } = await startStandaloneServer(server, {
    listen: { port },
    cors: {
        origin: ["http://localhost:5173"],
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"]
    },
    csrfPrevention: false,
    context: async ({ req }) => ({ req })
});

console.log(`Server is running at ${url}`);