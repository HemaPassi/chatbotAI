console.log("welcome to CHATOMR");

//import OpenAI from "openai";
import { tavily } from "@tavily/core";
import Groq from "groq-sdk";
import NodeCache from "node-cache";

// const client = new OpenAI({
//   apiKey: process.env.GROQ_API_KEY,
//   baseURL: "https://api.groq.com/openai/v1",
// });

const tavly = tavily({ apiKey: process.env.TAVILY_API_KEY });
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const cache = new NodeCache({ stdTTL: 60 * 60 * 24, checkperiod: 320 });

export async function generate(userMessage, threadId) {
  //   const inputBox = readline.createInterface({
  //     input: process.stdin,
  //     output: process.stdout,
  //   });
  const baseMessagg = [
    {
      role: "system",
      content: `You are Dan, smart assistant. If you know the answer to a question, answer it directly in plain English. If answer require real-time, local or up-to-date information, or if you don't know the answer then use the availble tools to find it.
        You have access to following tools:
        webSearch({query}) : {query: string} use this to seach the internet for latest information.
        decide when touse your own knowledge and when to use the tool.
        Do not mention the tool unless needed.

        Eamples:
        what is the current president of USA? -> use the search tool to find details
        who won the world cup 2022? -> use searchWeb({query: "who won the world cup 2022?"})

        current date and time: ${new Date().toUTCString()}`,
    },
    // {
    //   role: "user",
    //   content: "when was iphone 16 lauanched",
    // },
  ];

  const messages = cache.get("threadId") ?? baseMessagg;

  //while (true) {
  // const question = await inputBox.question("You: ");
  // if (question.toLowerCase() == "bye") {
  //   break;
  // }
  messages.push({
    role: "user",
    content: userMessage,
  });
  const MAX_RETRIES = 5;
  let attempts = 0;

  while (true) {
    if (attempts >= MAX_RETRIES) {
      throw new Error("Max retries exceeded");
    }

    attempts++;
    const response = await getGroqChatCompletion(messages);

    const toolCalls = response.choices[0].message.tool_calls;
    if (!toolCalls) {
      //console.log(`Assistant : ${response.choices[0].message.content}`);
      cache.set("threadId", messages);
      return response.choices[0].message.content;
      //break;
    }

    for (const tool of toolCalls) {
      const functionName = tool.function.name;
      const functionParams = tool.function.arguments;

      if (functionName === "webSearch") {
        const res = await webSearch(JSON.parse(functionParams));
        // console.log("result is ", res);
        messages.push({
          tool_call_id: tool.id,
          role: "tool",
          name: functionName,
          content: res,
        });
      }
    }
  }
  // }
}

export async function getGroqChatCompletion(messages) {
  return groq.chat.completions.create({
    temperature: 0, // higher value like .8  will give more randome output but lower  value like .2 will make model more deterministic and focused.
    messages: messages,
    tools: [
      {
        type: "function",
        function: {
          name: "webSearch",
          description:
            "Search the latest information and realtime data on the internet.",
          parameters: {
            // JSON Schema object
            type: "object",
            properties: {
              query: {
                type: "string",
                description: "Search query to perfrom search",
              },
            },
            required: ["query"],
          },
        },
      },
    ],
    tool_choice: "auto", // incase llm doesnot have anser then will call automatically
    model: "openai/gpt-oss-20b",
  });
}

async function webSearch({ query }) {
  // will have tavily api call
  //console.log("quert ", query);
  console.log("Calling web search....");
  const response = await tavly.search(query);
  const finalData = response.results
    .map((result) => result.content)
    .join("\n\n");
  // console.log(response);
  return finalData;
}
