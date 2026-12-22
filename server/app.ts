import express, {Application} from 'express';
import helmet from "helmet";
import compression from "compression";
import cors from "cors";
import {requestLoggerMiddleware,errHandler} from './middlewares';
import router from "./routes";

// Builds the Express app without connecting to a database or opening a port,
// so tests can use it directly.
export function createApp(): Application {
  const app: Application = express();

  // sets security related http headers
  app.use(helmet());

  app.use(compression());

  // allows requests from any origin
  app.use(cors())

  // parse json request bodies
  app.use(express.json());

  app.use(requestLoggerMiddleware);

  app.use(router)

  app.use(errHandler)

  return app;
}
