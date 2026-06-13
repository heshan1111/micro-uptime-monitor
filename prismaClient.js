const { PrismaClient } = require('@prisma/client');

// Prisma 6 වලට කිසිම internal config එකක් ඕනේ නැහැ, ඌ කෙලින්ම schema එක කියවනවා
const prisma = new PrismaClient();

module.exports = prisma;