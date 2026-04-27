require("dotenv").config();

const bcrypt = require("bcrypt");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const defaultAdmin = {
  name: process.env.DEFAULT_ADMIN_NAME || "Administrador",
  email: process.env.DEFAULT_ADMIN_EMAIL || "admin@controlti.com",
  password: process.env.DEFAULT_ADMIN_PASSWORD || "Admin@123",
};

async function main() {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: defaultAdmin.email,
    },
  });

  if (existingUser) {
    if (existingUser.role !== "admin") {
      await prisma.user.update({
        where: {
          id: existingUser.id,
        },
        data: {
          role: "admin",
        },
      });
    }

    console.log(`Default admin ready: ${defaultAdmin.email}`);
    return;
  }

  const hashedPassword = await bcrypt.hash(defaultAdmin.password, 10);

  await prisma.user.create({
    data: {
      name: defaultAdmin.name,
      email: defaultAdmin.email,
      password: hashedPassword,
      role: "admin",
    },
  });

  console.log(`Default admin created: ${defaultAdmin.email}`);
}

main()
  .catch((error) => {
    console.error("Failed to seed default admin:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
