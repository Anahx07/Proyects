// ============================================================
//  Seed — Datos iniciales para desarrollo
//  Ejecutar con:  npm run seed
// ============================================================

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Sembrando datos iniciales...\n");

  // ── 1. Crear usuario ADMIN ─────────────────────────────
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@tienda.com" },
    update: {},
    create: {
      name: "Administrador",
      email: "admin@tienda.com",
      password: adminPassword,
      role: "ADMIN",
      phone: "0999999999",
    },
  });
  console.log(`✅ Admin creado: ${admin.email}`);

  // ── 2. Crear usuario CLIENT de prueba ──────────────────
  const clientPassword = await bcrypt.hash("cliente123", 10);
  const client = await prisma.user.upsert({
    where: { email: "cliente@test.com" },
    update: {},
    create: {
      name: "Cliente de Prueba",
      email: "cliente@test.com",
      password: clientPassword,
      role: "CLIENT",
      phone: "0988888888",
      address: "Av. Principal 123, Quito",
    },
  });
  console.log(`✅ Cliente creado: ${client.email}`);

  // ── 3. Crear productos de ejemplo ──────────────────────
  const products = [
    {
      name: "Nike Air Max 90",
      category: "SHOES",
      description: "Zapatillas clásicas con tecnología Air Max. Comodidad y estilo urbano.",
      price: 149.99,
      discountPrice: 119.99,
      stock: 25,
    },
    {
      name: "Adidas Ultraboost 23",
      category: "SHOES",
      description: "Zapatillas de running con suela Boost para máximo retorno de energía.",
      price: 189.99,
      stock: 15,
    },
    {
      name: "Converse Chuck Taylor All Star",
      category: "SHOES",
      description: "El ícono del calzado casual. Canvas de alta calidad.",
      price: 65.00,
      stock: 40,
    },
    {
      name: "Casio G-Shock GA-2100",
      category: "WATCHES",
      description: "Reloj resistente a golpes con diseño octagonal. Resistente al agua 200m.",
      price: 99.99,
      discountPrice: 79.99,
      stock: 30,
    },
    {
      name: "Seiko Presage Cocktail Time",
      category: "WATCHES",
      description: "Reloj automático con dial texturizado inspirado en cócteles. Elegancia japonesa.",
      price: 425.00,
      stock: 8,
    },
    {
      name: "Timex Weekender Chronograph",
      category: "WATCHES",
      description: "Cronógrafo accesible con correa intercambiable NATO. Perfecto para el día a día.",
      price: 75.00,
      stock: 20,
    },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }
  console.log(`✅ ${products.length} productos creados\n`);

  console.log("🎉 Seed completado exitosamente.");
  console.log("   Admin  → admin@tienda.com / admin123");
  console.log("   Client → cliente@test.com / cliente123");
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
