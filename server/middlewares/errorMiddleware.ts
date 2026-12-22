import {ErrorRequestHandler} from 'express';

export const errHandler : ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  // Mongoose throws a CastError when an id is not a valid ObjectId
  if (err.name === 'CastError') {
    return res.status(400).send({error: 'Invalid id'});
  }

  // errors from express.json(), such as malformed JSON
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).send({error: 'Invalid request'});
  }

  console.error('Uncaught exception: ', err)
  return res.status(500).send({error: 'Something went wrong'});
}
