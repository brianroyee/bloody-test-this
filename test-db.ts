import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({
  url: "file:./prisma/dev.db",
});

const prisma = new PrismaClient({ adapter });

async function checkUsers() {
  const users = await prisma.user.findMany();
  console.log("Total users:", users.length);
  console.log(
    "Users:",
    users.map((u) => ({ email: u.email, role: u.role }))
  );
  await prisma.$disconnect();
}

checkUsers();
