import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err.stack); // Log the error

  // Default to 500 if no specific error code
  let statusCode = 500;
  let message = 'Internal Server Error';

  // We can set status codes in our services later if we want
  // if (err.statusCode) {
  //   statusCode = err.statusCode;
  // }
  
  // For any error thrown by us
  if (err.message) {
    message = err.message;
    // Simple check for client-side errors
    if (err.message.includes('not found') || err.message.includes('required')) {
      statusCode = 400; // Bad Request
    }
  }

  res.status(statusCode).json({
    status: 'error',
    statusCode,
    message,
  });
};