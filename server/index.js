require('dotenv').config();
const createApp = require('./src/app');
const connectDB = require('./src/config/db');

const startServer = async () => {
  try {
    await connectDB();
    const port = Number(process.env.PORT) || 5000;
    createApp().listen(port, () => console.log(`Server listening on port ${port}`));
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) startServer();

module.exports = { startServer };
