export class NotImplementedException extends Error {
  constructor(message: string = 'Method not implemented.') {
    super(message);
    this.name = 'NotImplementedException';
  }
}
