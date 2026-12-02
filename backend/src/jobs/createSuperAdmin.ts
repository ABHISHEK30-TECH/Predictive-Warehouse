import readline from "readline";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../config/db.js";
import { User } from "../models/User.js";

// Only internal accounts can be promoted. A vendor or customer login is tied to a company record.
const PROMOTABLE_ROLES = ["Admin", "Warehouse Manager", "Inventory Staff"];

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
  const email = (process.env.SUPERADMIN_EMAIL || "").toLowerCase().trim();
  const name = (process.env.SUPERADMIN_NAME || "").trim();
  const password = process.env.SUPERADMIN_PASSWORD || "";

  if (!email || !name) {
    throw new Error(
      "Set SUPERADMIN_EMAIL and SUPERADMIN_NAME (and SUPERADMIN_PASSWORD for a new account).",
    );
  }

  await connectDB();

  console.log("");
  console.log(
    `Connected to database "${mongoose.connection.name}" on host "${mongoose.connection.host}".`,
  );
  console.log(`Account: ${email}`);
  console.log("");

  const answer = await ask(
    "Is this the database you want to change? Type YES to continue: ",
  );
  if (answer !== "YES") {
    console.log("Cancelled. Nothing was changed.");
    return;
  }

  const existing = await User.findOne({ email });

  if (existing) {
    if (existing.role === "Super Admin") {
      console.log("This account is already a Super Admin. Nothing to do.");
      return;
    }
    if (!PROMOTABLE_ROLES.includes(existing.role)) {
      throw new Error(
        `The account has the role "${existing.role}" and cannot be promoted. Use a different email.`,
      );
    }
    existing.role = "Super Admin";
    existing.status = "Active";
    await existing.save();
    console.log(
      `Done: ${email} is now a Super Admin. The password was not changed.`,
    );
    return;
  }

  if (password.length < 12) {
    throw new Error(
      "For a new account, SUPERADMIN_PASSWORD must have at least 12 characters.",
    );
  }

  await User.create({
    name,
    email,
    password, // hashed by the pre-save hook in User.ts
    role: "Super Admin",
    status: "Active",
    department: "Platform Administration",
  });
  console.log(`Done: the Super Admin ${email} was created.`);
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
