require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const users = [
    { name: "Admin User", email: "admin@taskflow.dev", password: "Admin@1234", role: "admin" },
    { name: "Regular User", email: "user@taskflow.dev",  password: "User@1234",  role: "user"  },
  ];

  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (exists) { console.log(`  Skip: ${u.email} (already exists)`); continue; }
    await User.create(u);
    console.log(`  Created: ${u.email} [${u.role}]`);
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
