import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

const conn = await mysql.createConnection(process.env.DATABASE_URL);

await conn.execute(`
  CREATE TABLE IF NOT EXISTS \`activity_log\` (
    \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
    \`userOpenId\` VARCHAR(64) NOT NULL,
    \`category\` ENUM('auth','drills','workouts','programs','exercises','media','courses','store','video','other') NOT NULL DEFAULT 'other',
    \`action\` VARCHAR(128) NOT NULL,
    \`metadata\` TEXT,
    \`ipAddress\` VARCHAR(64),
    \`userAgent\` TEXT,
    \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);
console.log("✓ activity_log table ready");

await conn.execute(`
  CREATE TABLE IF NOT EXISTS \`auth_log\` (
    \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
    \`userOpenId\` VARCHAR(64),
    \`userEmail\` VARCHAR(320),
    \`event\` ENUM('login','logout','login_failed','token_refresh','account_linked','signup') NOT NULL,
    \`provider\` ENUM('google','manus','email','unknown') NOT NULL DEFAULT 'unknown',
    \`success\` ENUM('yes','no') NOT NULL DEFAULT 'yes',
    \`errorMessage\` TEXT,
    \`ipAddress\` VARCHAR(64),
    \`userAgent\` TEXT,
    \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);
console.log("✓ auth_log table ready");

await conn.end();
console.log("Migration complete.");
