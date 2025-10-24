export const verifiedCodeGenerator = () => {
  const code: string = Math.floor(100000 + Math.random() * 900000).toString(); // Generates a 6-digit code

  const expiresTimer = new Date(Date.now() + 10 * 60 * 1000); // Code expires in 10 minutes

  return { code, expiresTimer };
};
