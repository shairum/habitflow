-- AlterTable
ALTER TABLE "User" ADD COLUMN     "password_hash" TEXT,
ADD COLUMN     "telegram_link_code" TEXT,
ADD COLUMN     "telegram_link_expires_at" TIMESTAMP(3),
ALTER COLUMN "tg_id" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "User_chat_id_key" ON "User"("chat_id");

-- CreateIndex
CREATE UNIQUE INDEX "User_telegram_link_code_key" ON "User"("telegram_link_code");
