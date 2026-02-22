import {
  BaseEvent,
  BaseState,
  MachineConfig,
  MachineSnapshot,
  Transition,
} from './types';
import {
  InvalidStateError,
  GuardExecutionError,
  ActionExecutionError
} from './errors';

/**
 * A type-safe finite state machine implementation.
 *
 * @template C The context type (extended state).
 * @template E The event type (discriminated union with `type`).
 * @template S The state type (discriminated union with `status`).
 */
export class StateMachine<C, E extends BaseEvent, S extends BaseState> {
  private config: MachineConfig<C, E, S>;
  private currentState: S['status'];
  private currentContext: C;
  private listeners: Set<(snapshot: MachineSnapshot<C, S>) => void>;

  /**
   * Creates a new instance of the state machine.
   *
   * @param config The configuration object defining states, transitions, and initial context.
   */
  constructor(config: MachineConfig<C, E, S>) {
    this.config = config;
    this.currentState = config.initial;
    // Shallow copy initial context to avoid mutation of config
    this.currentContext = { ...config.context };
    this.listeners = new Set();
  }

  /**
   * Returns the current state snapshot containing status and context.
   */
  get state(): MachineSnapshot<C, S> {
    return {
      status: this.currentState,
      context: this.currentContext,
    };
  }

  /**
   * Subscribe to state changes.
   * @param listener Callback function
   * @returns Unsubscribe function
   */
  subscribe(listener: (snapshot: MachineSnapshot<C, S>) => void): () => void {
    this.listeners.add(listener);
    // Emit current state immediately upon subscription?
    // Usually libraries do, but let's stick to changes or manual access.
    // Let's NOT emit immediately to keep it simple, strictly "changes".
    return () => this.listeners.delete(listener);
  }

  /**
   * Send an event to the state machine.
   * @param event The event object
   */
  send(event: E): void {
    const stateConfig = this.config.states[this.currentState];

    // Safety check, though types should prevent this
    if (!stateConfig) {
      throw new InvalidStateError(this.currentState);
    }

    if (!stateConfig.on) {
      return; // No transitions defined for this state
    }

    // TS doesn't easily infer that event.type is a key of stateConfig.on
    const transitions = stateConfig.on[event.type as keyof typeof stateConfig.on];

    if (!transitions) {
      return; // Event not handled in this state
    }

    const transitionList = Array.isArray(transitions) ? transitions : [transitions];

    for (const transition of transitionList) {
      // Evaluate guards
      // We pass a reconstructed state object { status: currentState } mostly for type compatibility
      // In a more complex implementation, we might store the actual State object if it had data
      const stateObj = { status: this.currentState } as S;

      const guards = transition.guards || [];
      let guardsPassed = true;

      try {
        guardsPassed = guards.every((guard) =>
          guard(this.currentContext, event, stateObj)
        );
      } catch (error) {
        throw new GuardExecutionError(
          `Error executing guard for event '${event.type}' in state '${this.currentState}'`,
          error
        );
      }

      if (guardsPassed) {
        this.executeTransition(transition, event);
        return; // Only execute the first matching transition
      }
    }
  }

  private executeTransition(transition: Transition<C, E, S>, event: E) {
    const sourceStatus = this.currentState;
    const sourceConfig = this.config.states[sourceStatus];

    // 1. Exit actions (if changing state)
    try {
        if (transition.target) {
            if (sourceConfig.exit) {
                sourceConfig.exit.forEach(action =>
                    action(this.currentContext, event, { status: sourceStatus } as S)
                );
            }
        }
    } catch (error) {
        throw new ActionExecutionError(`Error executing exit action in state '${sourceStatus}'`, error);
    }

    // 2. Transition actions
    try {
        if (transition.actions) {
            transition.actions.forEach(action =>
                action(this.currentContext, event, { status: sourceStatus } as S)
            );
        }
    } catch (error) {
        throw new ActionExecutionError(`Error executing transition action for event '${event.type}'`, error);
    }

    // 3. Update State
    if (transition.target) {
        this.currentState = transition.target;
        const targetConfig = this.config.states[transition.target];

        // 4. Entry actions
        try {
            if (targetConfig && targetConfig.entry) {
                targetConfig.entry.forEach(action =>
                    action(this.currentContext, event, { status: transition.target! } as S)
                );
            }
        } catch (error) {
            throw new ActionExecutionError(`Error executing entry action for state '${transition.target}'`, error);
        }
    }

    // Notify listeners
    this.notify();
  }

  private notify() {
    const snapshot = this.state;
    this.listeners.forEach((listener) => listener(snapshot));
  }
}
