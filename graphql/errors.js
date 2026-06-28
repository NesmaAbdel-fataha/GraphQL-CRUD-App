


export class MyCustomError extends Error {
  constructor(message, code) {
    super(message);
    this.name = "MyCustomError";
    this.extensions = { code }; 
  }
}