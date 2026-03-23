const express = require("express");
const cors = require("cors");
const healthRoutes = require("./routes/healthRoutes");
const chatRoutes = require("./routes/chatRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/chat", chatRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
