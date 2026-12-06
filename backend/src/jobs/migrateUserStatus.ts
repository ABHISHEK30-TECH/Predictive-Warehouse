import readline from "readline";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../config/db.js";
import { User } from "../models/User.js";

function ask(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  await connectDB();

  const missing = await User.countDocuments({ status: { $exists: false } });

  console.log("");
  console.log(
    `Connected to database "${mongoose.connection.name}" on host "${mongoose.connection.host}".`,
  );
  console.log(`Users without a status: ${missing}`);
  console.log("");

  if (missing === 0) {
    console.log("Nothing to do.");
    return;
  }

  const answer = await ask(
    `Set status "Active" on these ${missing} users? Type YES to continue: `,
  );
  if (answer !== "YES") {
    console.log("Cancelled. Nothing was changed.");
    return;
  }

  const result = await User.updateMany(
    { status: { $exists: false } },
    { $set: { status: "Active" } },
  );
  console.log(`Done: ${result.modifiedCount} users updated.`);
}

main()
  .then(async () => {
    await disconnectDB();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("Error:", err.message);
    await disconnectDB();
    process.exit(1);
  });
