-- Demo da BIA Completa no número comercial.
-- Obs.: a tabela "chats" (e "n8n_chat_histories") é da BIA Completa no n8n e
-- não é gerenciada pelo Prisma: esta migração NÃO mexe nos dados dela.

-- CreateTable
CREATE TABLE "Configuracao" (
    "chave" TEXT NOT NULL,
    "valor" JSONB NOT NULL,
    "atualizadaEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Configuracao_pkey" PRIMARY KEY ("chave")
);

-- CreateTable
CREATE TABLE "SessaoDemo" (
    "telefone" TEXT NOT NULL,
    "prospectId" UUID,
    "por" TEXT NOT NULL,
    "iniciadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SessaoDemo_pkey" PRIMARY KEY ("telefone")
);

-- CreateIndex
CREATE INDEX "SessaoDemo_expiraEm_idx" ON "SessaoDemo"("expiraEm");

-- Mesma regra das outras tabelas: a API pública do Supabase não lê nada.
-- (o app usa a conexão direta; o n8n usa service_role/Postgres, que passam por cima do RLS)
ALTER TABLE "Configuracao" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SessaoDemo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "chats" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "n8n_chat_histories" ENABLE ROW LEVEL SECURITY;
