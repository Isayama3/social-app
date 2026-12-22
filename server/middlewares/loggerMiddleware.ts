import {RequestHandler} from 'express';

// The body is not logged because it can hold passwords.
export const requestLoggerMiddleware: RequestHandler = 
  (req, res, next) =>{
    console.log('New Request', req.method, req.path)
    next();
  }
