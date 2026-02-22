export class StateMachineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StateMachineError';
    // Restore prototype chain for instanceof checks
    Object.setPrototypeOf(this, StateMachineError.prototype);
  }
}

export class InvalidStateError extends StateMachineError {
  constructor(state: string) {
    super(`State '${state}' is not defined in the machine configuration.`);
    this.name = 'InvalidStateError';
    Object.setPrototypeOf(this, InvalidStateError.prototype);
  }
}

export class GuardExecutionError extends StateMachineError {
    constructor(message: string, public cause?: unknown) {
        super(message);
        this.name = 'GuardExecutionError';
        Object.setPrototypeOf(this, GuardExecutionError.prototype);
    }
}

export class ActionExecutionError extends StateMachineError {
    constructor(message: string, public cause?: unknown) {
        super(message);
        this.name = 'ActionExecutionError';
        Object.setPrototypeOf(this, ActionExecutionError.prototype);
    }
}
