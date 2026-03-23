const express = require("express");
const { postChatCommand } = require("../controllers/chatController");

const router = express.Router();

router.post("/command", postChatCommand);

module.exports = router;
