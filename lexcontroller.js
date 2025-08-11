import {
  PostTextCommand,
  LexRuntimeServiceClient,
} from "@aws-sdk/client-lex-runtime-service";
import dotenv from "dotenv";

dotenv.config();

const lexClient = new LexRuntimeServiceClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const sendMessageToLex = async (req, res) => {
  const { message, sessionId } = req.body;
  console.log(message, sessionId);

  const params = {
    botName: process.env.LEX_BOT_NAME,
    botAlias: process.env.LEX_BOT_ALIAS,
    userId: `${sessionId}-user`,
    inputText: message,
  };

  try {
    const command = new PostTextCommand(params);
    const response = await lexClient.send(command);

    res.json({ response });
  } catch (error) {
    console.error("Lex Error:", error);
    res.status(500).json({ error: "Error processing Lex request" });
  }
};

export { sendMessageToLex };
