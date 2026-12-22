import mongoose from 'mongoose';
import config from './config/config';
import {createApp} from './app';
import {initDb} from './datastore';

async function startServer() {
  for (const name of ['JWT_SECRET', 'PASSWORD_SALT']) {
    if (!process.env[name]) {
      throw new Error(`Missing ${name}`);
    }
  }

  await mongoose.connect(config.mongo.url, { retryWrites: true, w: 'majority' });
  console.log('Connected to MongoDB.');

  initDb();

  createApp().listen(config.server.port, () => {
    console.log(`Listening on port ${config.server.port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start.', error);
  process.exit(1);
});
