import { describe, it, expect, vi } from 'vitest';
import { StateMachine } from '../src/StateMachine';
import { toDot } from '../src/dot';
import { MachineConfig } from '../src/types';
import { InvalidStateError, GuardExecutionError, ActionExecutionError } from '../src/errors';

// Example types for tests
interface TrafficLightContext {
  cycleCount: number;
}

type TrafficLightState =
  | { status: 'red' }
  | { status: 'green' }
  | { status: 'yellow' };

type TrafficLightEvent =
  | { type: 'TIMER' }
  | { type: 'POWER_OUTAGE' }
  | { type: 'POWER_RESTORE' };

describe('StateMachine', () => {
  it('should initialize with correct state and context', () => {
    const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
      initial: 'red',
      context: { cycleCount: 0 },
      states: {
        red: {},
        green: {},
        yellow: {},
      },
    };
    const machine = new StateMachine(config);
    expect(machine.state).toEqual({
      status: 'red',
      context: { cycleCount: 0 },
    });
  });

  it('should transition correctly on events', () => {
    const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
      initial: 'red',
      context: { cycleCount: 0 },
      states: {
        red: {
          on: { TIMER: { target: 'green' } },
        },
        green: {
          on: { TIMER: { target: 'yellow' } },
        },
        yellow: {
          on: { TIMER: { target: 'red' } },
        },
      },
    };

    const machine = new StateMachine(config);
    machine.send({ type: 'TIMER' });
    expect(machine.state.status).toBe('green');
    machine.send({ type: 'TIMER' });
    expect(machine.state.status).toBe('yellow');
    machine.send({ type: 'TIMER' });
    expect(machine.state.status).toBe('red');
  });

  it('should execute entry, exit, and transition actions', () => {
    const exitSpy = vi.fn();
    const entrySpy = vi.fn();
    const transitionSpy = vi.fn();

    const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
      initial: 'red',
      context: { cycleCount: 0 },
      states: {
        red: {
          exit: [exitSpy],
          on: {
            TIMER: {
              target: 'green',
              actions: [transitionSpy],
            },
          },
        },
        green: {
          entry: [entrySpy],
        },
        yellow: {},
      },
    };

    const machine = new StateMachine(config);
    machine.send({ type: 'TIMER' });

    expect(exitSpy).toHaveBeenCalledTimes(1);
    expect(transitionSpy).toHaveBeenCalledTimes(1);
    expect(entrySpy).toHaveBeenCalledTimes(1);
  });

  it('should respect guards blocking transitions', () => {
    const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
      initial: 'red',
      context: { cycleCount: 0 },
      states: {
        red: {
          on: {
            TIMER: {
              target: 'green',
              guards: [() => false], // Always false
            },
          },
        },
        green: {},
        yellow: {},
      },
    };

    const machine = new StateMachine(config);
    machine.send({ type: 'TIMER' });
    expect(machine.state.status).toBe('red');
  });

  it('should allow transitions when guards pass', () => {
    const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
      initial: 'red',
      context: { cycleCount: 10 },
      states: {
        red: {
          on: {
            TIMER: {
              target: 'green',
              guards: [(ctx) => ctx.cycleCount > 5],
            },
          },
        },
        green: {},
        yellow: {},
      },
    };

    const machine = new StateMachine(config);
    machine.send({ type: 'TIMER' });
    expect(machine.state.status).toBe('green');
  });

  it('should support internal transitions (no target state)', () => {
    const actionSpy = vi.fn();
    const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
      initial: 'red',
      context: { cycleCount: 0 },
      states: {
        red: {
          on: {
            TIMER: {
              actions: [actionSpy],
            },
          },
        },
        green: {},
        yellow: {},
      },
    };

    const machine = new StateMachine(config);
    machine.send({ type: 'TIMER' });
    expect(machine.state.status).toBe('red');
    expect(actionSpy).toHaveBeenCalled();
  });

  it('should generate valid DOT output', () => {
    const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
      initial: 'red',
      context: { cycleCount: 0 },
      states: {
        red: {
          on: { TIMER: { target: 'green' } },
        },
        green: {
          on: { TIMER: { target: 'yellow' } },
        },
        yellow: {
          on: { TIMER: { target: 'red' } },
        },
      },
    };

    const dot = toDot(config);
    expect(dot).toContain('digraph StateMachine {');
    expect(dot).toContain('__initial__ -> "red";');
    expect(dot).toContain('"red" -> "green" [label="TIMER"];');
    expect(dot).toContain('"green" -> "yellow" [label="TIMER"];');
  });

  it('should handle context updates within actions', () => {
      const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
          initial: 'red',
          context: { cycleCount: 0 },
          states: {
              red: {
                  on: {
                      TIMER: {
                          target: 'green',
                          actions: [(ctx) => { ctx.cycleCount += 1; }]
                      }
                  }
              },
              green: {},
              yellow: {}
          }
      };

      const machine = new StateMachine(config);
      machine.send({ type: 'TIMER' });
      expect(machine.state.context.cycleCount).toBe(1);
      expect(machine.state.status).toBe('green');
  });

  it('should throw InvalidStateError if state is missing from config', () => {
    const config: any = {
      initial: 'red',
      context: { cycleCount: 0 },
      states: {
        // 'red' is missing
        green: {},
      },
    };
    const machine = new StateMachine(config);
    expect(() => machine.send({ type: 'TIMER' })).toThrow(InvalidStateError);
  });

  it('should throw GuardExecutionError when guard throws', () => {
    const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
        initial: 'red',
        context: { cycleCount: 0 },
        states: {
            red: {
                on: {
                    TIMER: {
                        target: 'green',
                        guards: [() => { throw new Error('guard failed'); }]
                    }
                }
            },
            green: {},
            yellow: {}
        }
    };
    const machine = new StateMachine(config);
    expect(() => machine.send({ type: 'TIMER' })).toThrow(GuardExecutionError);
  });

  it('should throw ActionExecutionError when action throws', () => {
    const config: MachineConfig<TrafficLightContext, TrafficLightEvent, TrafficLightState> = {
        initial: 'red',
        context: { cycleCount: 0 },
        states: {
            red: {
                on: {
                    TIMER: {
                        target: 'green',
                        actions: [() => { throw new Error('action failed'); }]
                    }
                }
            },
            green: {},
            yellow: {}
        }
    };
    const machine = new StateMachine(config);
    expect(() => machine.send({ type: 'TIMER' })).toThrow(ActionExecutionError);
  });
});
