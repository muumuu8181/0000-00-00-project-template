# Typed Finite State Machine

A lightweight, type-safe finite state machine (FSM) library for TypeScript. It uses discriminated unions for state and event definitions, ensuring compile-time safety for transitions and runtime flexibility.

## Features

- **Type Safety**: Built with TypeScript discriminated unions.
- **Guards**: Conditional transitions.
- **Actions**: Entry, exit, and transition side effects.
- **Context**: Extended state management.
- **DOT Export**: Generate Graphviz visualizations.
- **Zero Dependencies**: (Runtime)

## Installation

```bash
npm install 328-state-machine-ts
```

## Usage

### 1. Define Types

```typescript
// Define your states
type TrafficLightState =
  | { status: 'red' }
  | { status: 'green' }
  | { status: 'yellow' };

// Define your events
type TrafficLightEvent =
  | { type: 'TIMER' }
  | { type: 'POWER_OUTAGE' };

// Define context (extended state)
interface Context {
  cycles: number;
}
```

### 2. Configure Machine

```typescript
import { StateMachine, MachineConfig, toDot } from '328-state-machine-ts';

const config: MachineConfig<Context, TrafficLightEvent, TrafficLightState> = {
  initial: 'red',
  context: { cycles: 0 },
  states: {
    red: {
      on: {
        TIMER: { target: 'green' }
      },
      exit: [(ctx) => console.log('Leaving red')]
    },
    green: {
      on: {
        TIMER: { target: 'yellow' }
      }
    },
    yellow: {
      on: {
        TIMER: {
          target: 'red',
          actions: [(ctx) => ctx.cycles++]
        }
      }
    }
  }
};

const machine = new StateMachine(config);
```

### 3. Interact

```typescript
machine.subscribe((state) => {
  console.log('Current state:', state.status);
});

machine.send({ type: 'TIMER' });
// Output: 'green'
```

### 4. Export to DOT

```typescript
console.log(toDot(config));
```

## API

### `StateMachine<C, E, S>`

#### `constructor(config: MachineConfig<C, E, S>)`
Initializes the machine with the given configuration.

#### `send(event: E): void`
Sends an event to the machine. Triggers transitions if guards pass.
If a transition occurs, entry/exit actions are executed.

#### `get state(): MachineSnapshot<C, S>`
Returns the current state status and context.

#### `subscribe(listener): () => void`
Subscribes to state changes. Returns an unsubscribe function.

### Configuration (`MachineConfig`)

- `initial`: Initial state status.
- `context`: Initial context data.
- `states`: Map of state definitions.

### Transition Definition

- `target`: Target state status.
- `guards`: Array of functions `(ctx, event, state) => boolean`.
- `actions`: Array of functions `(ctx, event, state) => void`.

## License

MIT
