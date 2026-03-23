const { getMapCommandFromQuery } = require("../services/ollamaService");

const postChatCommand = async (req, res, next) => {
  try {
    const { message } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "message is required"
      });
    }

    const command = await getMapCommandFromQuery(message);

    return res.status(200).json({
      success: true,
      command
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  postChatCommand
};
