export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? process.env.COOKIE_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  ownerEmail: process.env.OWNER_EMAIL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  isProduction: process.env.NODE_ENV === "production",
  // iDrive e2 Configuration
  idriveE2Endpoint: process.env.IDRIVE_E2_ENDPOINT ?? "https://s3.idriveone.com",
  idriveE2AccessKeyId: process.env.IDRIVE_E2_ACCESS_KEY_ID ?? "",
  idriveE2SecretAccessKey: process.env.IDRIVE_E2_SECRET_ACCESS_KEY ?? "",
  idriveE2Bucket: process.env.IDRIVE_E2_BUCKET ?? "",
};
