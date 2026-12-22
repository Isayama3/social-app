import dotenv from 'dotenv';

dotenv.config();

const config = {
    mongo: {
        url: process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/social-app',
    },
    server: {
        port: Number(process.env.APP_PORT) || 3000,
    },
};

export default config;
