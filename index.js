import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import bodyParser from "body-parser";
import http from "http";
import { Server as socketIo } from "socket.io";
import cookieParser from 'cookie-parser';

//Security packges
import helmet from "helmet";

import dbConnection from "./db/db.js";
import router from "./routes/index.js";
import "./helper/corn.js";


dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

dbConnection();

const server = http.createServer(app);
const io = new socketIo(server, { cors: { origin: "*" } });

app.use(helmet());
app.use(cors({
  origin: 'http://localhost:3000', // Your frontend URL
  credentials: true, // Allow credentials to be sent
}));
app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(router);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
