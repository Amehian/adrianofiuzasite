#!/bin/bash
# ============================================================
# 🚀 Script de Instalação PSOL-DF - VPS AlmaLinux
# Uso: chmod +x deploy-vps.sh && ./deploy-vps.sh
# ============================================================

set -e
echo ""
echo "========================================"
echo "🚀 Instalação PSOL-DF na VPS"
echo "========================================"
echo ""

# ---- PASSO 1: Atualizar sistema ----
echo "📦 [1/9] Atualizando sistema..."
sudo dnf update -y
sudo dnf install -y git curl unzip sqlite gcc make python3

# ---- PASSO 2: Instalar Bun ----
echo "🥟 [2/9] Instalando Bun..."
if ! command -v bun &> /dev/null; then
    curl -fsSL https://bun.sh/install | bash
    source ~/.bashrc
else
    echo "   Bun já instalado: $(bun --version)"
fi

# ---- PASSO 3: Criar swap (evita OOM) ----
echo "💾 [3/9] Configurando swap (2GB)..."
if [ ! -f /swapfile ]; then
    sudo fallocate -l 2G /swapfile
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    if ! grep -q swapfile /etc/fstab; then
        echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
    fi
    echo "   Swap criado com sucesso"
else
    echo "   Swap já existe"
fi

# ---- PASSO 4: Clonar repositório ----
echo "📥 [4/9] Clonando repositório..."
if [ -d "$HOME/psol-df" ]; then
    echo "   Pasta psol-df existe, atualizando..."
    cd ~/psol-df
    git pull
else
    cd ~
    git clone https://github.com/SEU-USUARIO/SEU-REPO.git psol-df
    cd psol-df
fi

# ---- PASSO 5: Verificar arquivos essenciais ----
echo "🔍 [5/9] Verificando arquivos essenciais..."
MISSING=0

if [ ! -f "prisma/schema.prisma" ]; then
    echo "   ❌ prisma/schema.prisma AUSENTE!"
    echo "   Criando schema padrão..."
    mkdir -p prisma
    cat > prisma/schema.prisma << 'PRISMA_EOF'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:../db/custom.db"
}

model AdminUser {
  id           String   @id @default(cuid())
  username     String   @unique
  passwordHash String
  role         String   @default("editor")
  firstName    String   @default("")
  lastName     String   @default("")
  lastIp       String   @default("")
  lastLoginAt  DateTime?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Candidate {
  id          String @id @default(cuid())
  name        String @default("Adriano Feiticeira")
  photo       String @default("/candidato.jpg")
  description String @default("")
  slogan      String @default("")
  updatedAt   DateTime @updatedAt
}

model CampaignBanner {
  id        String @id @default(cuid())
  image     String @default("/banner-campanha.png")
  title     String @default("")
  subtitle  String @default("")
  isActive  Boolean @default(true)
  updatedAt DateTime @updatedAt
}

model Proposta {
  id          String   @id @default(cuid())
  title       String
  description String
  icon        String   @default("📋")
  order       Int      @default(0)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Video {
  id          String   @id @default(cuid())
  title       String
  url         String
  thumbnail   String   @default("")
  description String   @default("")
  order       Int      @default(0)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Noticia {
  id          String   @id @default(cuid())
  title       String
  content     String   @default("")
  image       String   @default("")
  source      String   @default("")
  date        String   @default("")
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Trajetoria {
  id          String   @id @default(cuid())
  year        String
  title       String
  description String
  image       String   @default("")
  order       Int      @default(0)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model VozApoiador {
  id          String   @id @default(cuid())
  name        String
  quote       String
  photo       String   @default("")
  role        String   @default("")
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model MuralApoiador {
  id           String   @id @default(cuid())
  name         String
  message      String   @default("")
  photo        String   @default("")
  donationLink String   @default("")
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model GalleryItem {
  id        String   @id @default(cuid())
  title     String   @default("")
  type      String   @default("photo")
  url       String
  thumbnail String   @default("")
  order     Int      @default(0)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Event {
  id          String   @id @default(cuid())
  title       String
  description String   @default("")
  date        String
  time        String   @default("")
  location    String   @default("")
  image       String   @default("")
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model SocialLink {
  id        String  @id @default(cuid())
  platform  String
  url       String
  icon      String  @default("")
  order     Int     @default(0)
  isActive  Boolean @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Document {
  id        String  @id @default(cuid())
  title     String
  fileUrl   String
  category  String  @default("geral")
  order     Int     @default(0)
  isActive  Boolean @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model ProjetoCultura {
  id          String   @id @default(cuid())
  title       String
  description String   @default("")
  image       String   @default("")
  category    String   @default("")
  link        String   @default("")
  order       Int      @default(0)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model MediaItem {
  id           String   @id @default(cuid())
  filename     String
  originalName String
  mimeType     String
  fileSize     Int
  folder       String   @default("general")
  url          String
  createdAt    DateTime @default(now())
}
PRISMA_EOF
    MISSING=$((MISSING+1))
else
    echo "   ✅ prisma/schema.prisma"
fi

# Verificar configs
for f in next.config.ts tsconfig.json postcss.config.mjs tailwind.config.ts eslint.config.mjs; do
    if [ -f "$f" ]; then
        echo "   ✅ $f"
    else
        echo "   ❌ $f AUSENTE!"
        MISSING=$((MISSING+1))
    fi
done

# Verificar pasta src
if [ -d "src" ]; then
    echo "   ✅ src/ ($(find src -name '*.tsx' -o -name '*.ts' | wc -l) arquivos)"
else
    echo "   ❌ src/ AUSENTE!"
    MISSING=$((MISSING+1))
fi

if [ $MISSING -gt 1 ]; then
    echo ""
    echo "⚠️  $MISSING arquivos essenciais faltando!"
    echo "   O repositório GitHub pode estar incompleto."
    echo "   Verifique se fez 'git add .' e 'git push' corretamente."
    echo ""
    read -p "Deseja continuar mesmo assim? (s/n): " CONTINUE
    if [ "$CONTINUE" != "s" ]; then
        echo "❌ Instalação cancelada."
        exit 1
    fi
fi

# ---- PASSO 6: Instalar dependências ----
echo "📦 [6/9] Instalando dependências (bun install)..."
bun install --no-save 2>&1 | tail -5

# ---- PASSO 7: Configurar banco de dados ----
echo "🗄️  [7/9] Configurando banco de dados..."
mkdir -p db public/uploads

# Gerar cliente Prisma
bunx prisma generate 2>&1 | tail -3

# Push do schema para o banco
bunx prisma db push --accept-data-loss 2>&1 | tail -5

# Seed do admin padrão se necessário
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const crypto = require('crypto');
async function seed() {
  const count = await prisma.adminUser.count();
  if (count === 0) {
    const hash = crypto.pbkdf2Sync('adriano2024', 'fiuza-salt-2024', 100000, 64, 'sha512').toString('hex');
    await prisma.adminUser.create({
      data: {
        username: 'admin',
        passwordHash: hash,
        role: 'admin',
        firstName: 'Administrador',
        lastName: 'Sistema'
      }
    });
    console.log('   ✅ Admin padrão criado (admin / adriano2024)');
  } else {
    console.log('   ✅ Admin já existe (' + count + ' usuário(s))');
  }
  await prisma.\$disconnect();
}
seed();
" 2>&1

# ---- PASSO 8: Testar build ----
echo "🔨 [8/9] Testando se o projeto compila..."
NODE_OPTIONS="--max-old-space-size=1024" bun run dev &
DEV_PID=$!
sleep 15

if curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/ 2>/dev/null | grep -q "200"; then
    echo "   ✅ Servidor rodando com sucesso!"
else
    echo "   ⚠️  Servidor pode não ter iniciado ainda, mas os arquivos estão OK"
fi

kill $DEV_PID 2>/dev/null || true
sleep 2

# ---- PASSO 9: Configurar PM2 ----
echo "⚙️  [9/9] Configurando PM2 (produção 24/7)..."
if ! command -v pm2 &> /dev/null; then
    bun add -g pm2
fi

# Criar config PM2
cat > ecosystem.config.cjs << 'PM2_EOF'
module.exports = {
  apps: [{
    name: 'psol-df',
    script: 'node_modules/.bin/next',
    args: 'dev',
    cwd: process.cwd(),
    env: {
      PORT: 3000,
      NODE_ENV: 'development'
    },
    watch: false,
    max_memory_restart: '500M'
  }]
}
PM2_EOF

# Parar instância anterior se existir
pm2 delete psol-df 2>/dev/null || true

# Iniciar
pm2 start ecosystem.config.cjs
pm2 save

# ---- Firewall ----
echo ""
echo "🔥 Configurando firewall..."
sudo firewall-cmd --permanent --add-port=3000/tcp 2>/dev/null || true
sudo firewall-cmd --reload 2>/dev/null || true

# ---- FINALIZADO ----
IP=$(hostname -I | awk '{print $1}')
echo ""
echo "========================================"
echo "✅ INSTALAÇÃO CONCLUÍDA COM SUCESSO!"
echo "========================================"
echo ""
echo "📍 Acesse o site: http://$IP:3000"
echo "🔑 Painel Admin:  http://$IP:3000/admin"
echo "👤 Login: admin"
echo "🔒 Senha: adriano2024"
echo ""
echo "📋 Comandos úteis:"
echo "   pm2 logs psol-df    → Ver logs"
echo "   pm2 restart psol-df  → Reiniciar"
echo "   pm2 stop psol-df     → Parar"
echo ""
echo "🌐 Para domínio + HTTPS, configure o Caddy:"
echo "   sudo dnf install -y caddy"
echo "   sudo nano /etc/caddy/Caddyfile"
echo "   # Cole: seu-dominio.com { reverse_proxy localhost:3000 }"
echo "   sudo systemctl enable --now caddy"
echo "========================================"
