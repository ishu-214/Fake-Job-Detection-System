require('dotenv').config();
const connectDB = require('./src/config/db');
const seedDefaultUsers = require('./src/utils/seedAdmin');
const app = require('./src/app');

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  await seedDefaultUsers();

  app.listen(PORT, () => {
    console.log(`[BACKEND] JobShield AI API running on http://localhost:${PORT}`);
    console.log(`[DOCS] Swagger UI available at http://localhost:${PORT}/api-docs`);
  });
}

startServer();
