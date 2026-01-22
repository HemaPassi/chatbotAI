console.log("welcome to GenAI groq cloud");

// import readline from "node:readline/promises";
// //import OpenAI from "openai";
// import { tavily } from "@tavily/core";
// import Groq from "groq-sdk";

// const client = new OpenAI({
//   apiKey: process.env.GROQ_API_KEY,
//   baseURL: "https://api.groq.com/openai/v1",
// });

// const tavly = tavily({ apiKey: process.env.TAVILY_API_KEY });
// const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// async function main() {
//   const inputBox = readline.createInterface({
//     input: process.stdin,
//     output: process.stdout,
//   });
//   const messages = [
//     {
//       role: "system",
//       content: `You are Dan, smart assistant who answer asked questions.
//         You have access to following tools:
//         searchWeb({query}) : {query: string} // Search the latest information and realtime data on the internet.
//         current date and time: ${new Date().toUTCString()}`,
//     },
//     // {
//     //   role: "user",
//     //   content: "when was iphone 16 lauanched",
//     // },
//   ];

//   while (true) {
//     const question = await inputBox.question("You: ");
//     if (question.toLowerCase() == "bye") {
//       break;
//     }
//     messages.push({
//       role: "user",
//       content: question,
//     });
//     while (true) {
//       const response = await getGroqChatCompletion(messages);

//       const toolCalls = response.choices[0].message.tool_calls;
//       if (!toolCalls) {
//         console.log(`Assistant : ${response.choices[0].message.content}`);
//         break;
//       }

//       for (const tool of toolCalls) {
//         const functionName = tool.function.name;
//         const functionParams = tool.function.arguments;

//         if (functionName === "webSearch") {
//           const res = await webSearch(JSON.parse(functionParams));
//           // console.log("result is ", res);
//           messages.push({
//             tool_call_id: tool.id,
//             role: "tool",
//             name: functionName,
//             content: res,
//           });
//         }
//       }
//     }
//   }
//   inputBox.close();
// }

// export async function getGroqChatCompletion(messages) {
//   return groq.chat.completions.create({
//     temperature: 0, // higher value like .8  will give more randome output but lower  value like .2 will make model more deterministic and focused.
//     messages: messages,
//     tools: [
//       {
//         type: "function",
//         function: {
//           name: "webSearch",
//           description:
//             "Search the latest information and realtime data on the internet.",
//           parameters: {
//             // JSON Schema object
//             type: "object",
//             properties: {
//               query: {
//                 type: "string",
//                 description: "Search query to perfrom search",
//               },
//             },
//             required: ["query"],
//           },
//         },
//       },
//     ],
//     tool_choice: "auto", // incase llm doesnot have anser then will call automatically
//     model: "openai/gpt-oss-20b",
//   });
// }

// main();

// async function webSearch({ query }) {
//   // will have tavily api call
//   //console.log("quert ", query);
//   console.log("Calling web search....");
//   const response = await tavly.search(query);
//   const finalData = response.results
//     .map((result) => result.content)
//     .join("\n\n");
//   // console.log(response);
//   return finalData;
// }
