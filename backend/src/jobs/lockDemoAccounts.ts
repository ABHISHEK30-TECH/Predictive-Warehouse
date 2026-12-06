import readline from "readline";
import crypto from "crypto";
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

  const demoUsers = await User.find({
    email: { $regex: "@warehouse\\.local$", $options: "i" },
  });

  console.log("");
  console.log(
    `Connected to database "${mongoose.connection.name}" on host "${mongoose.connection.host}".`,
  );
  console.log(`Demo accounts found: ${demoUsers.length}`);
  demoUsers.forEach((u) => console.log(` - ${u.email} (${u.role})`));
  console.log("");

  if (demoUsers.length === 0) {
    console.log("Nothing to do.");
    return;
  }

  const answer = await ask(
    "Give these accounts a random password and suspend them? Type YES to continue: ",
  );
  if (answer !== "YES") {
    console.log("Cancelled. Nothing was changed.");
    return;
  }

  for (const u of demoUsers) {
    u.password = crypto.randomBytes(24).toString("base64url"); // nobody knows it; hashed by the pre-save hook
    u.status = "Suspended";
    await u.save();
  }
  console.log(`Done: ${demoUsers.length} demo accounts are locked.`);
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
