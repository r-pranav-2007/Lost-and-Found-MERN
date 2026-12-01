// Error carrying an HTTP status code, thrown from controllers and handled centrally
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

export default ApiError;
