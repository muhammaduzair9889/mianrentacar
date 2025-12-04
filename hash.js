import bcrypt from "bcryptjs";

const password = "SystemConfig@958";   // your new password

const hashPassword = async () => {
  const hashed = await bcrypt.hash(password, 10);
  console.log("Hashed Password:", hashed);
};

hashPassword();
