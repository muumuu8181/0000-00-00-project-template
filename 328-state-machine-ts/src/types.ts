/**
 * Base interface for all events.
 * Events must have a `type` property string to identify them.
 */
export interface BaseEvent {
  type: string;
}

/**
 * Base interface for all states.
 * States must have a `status` property string to identify them.
 */
export interface BaseState {
  status: string;
}

/**
 * An action function that performs a side effect.
 * @template C The context type.
 * @template E The event type.
 * @template S The state type.
 * @param context The current context.
 * @param event The event that triggered the action.
 * @param state The current state definition.
 */
export type Action<C, E extends BaseEvent, S extends BaseState> = (
  context: C,
  event: E,
  state: S
) => void;

/**
 * A guard function that determines if a transition should occur.
 * @template C The context type.
 * @template E The event type.
 * @template S The state type.
 * @param context The current context.
 * @param event The event that triggered the guard check.
 * @param state The current state definition.
 * @returns `true` if the transition is allowed, `false` otherwise.
 */
export type Guard<C, E extends BaseEvent, S extends BaseState> = (
  context: C,
  event: E,
  state: S
) => boolean;

/**
 * Defines a transition from one state to another (or internal).
 * @template C The context type.
 * @template E The event type.
 * @template S The state type.
 */
export interface Transition<C, E extends BaseEvent, S extends BaseState> {
  /** The target state status. If undefined, the transition is internal. */
  target?: S['status'];
  /** An array of guard functions. All must return true for the transition to occur. */
  guards?: Guard<C, E, S>[];
  /** An array of action functions to execute during the transition. */
  actions?: Action<C, E, S>[];
}

/**
 * Defines the behavior for a specific state node.
 * @template C The context type.
 * @template E The event type.
 * @template S The state type.
 */
export interface StateNode<C, E extends BaseEvent, S extends BaseState> {
  /**
   * A map of event types to transition definitions.
   * Can be a single transition or an array of transitions (evaluated in order).
   */
  on?: {
    [EventType in E['type']]?:
      | Transition<C, Extract<E, { type: EventType }>, S>
      | Transition<C, Extract<E, { type: EventType }>, S>[];
  };
  /** Actions to execute when entering this state. */
  entry?: Action<C, E, S>[];
  /** Actions to execute when exiting this state. */
  exit?: Action<C, E, S>[];
}

/**
 * Configuration object for the state machine.
 * @template C The context type.
 * @template E The event type.
 * @template S The state type.
 */
export interface MachineConfig<C, E extends BaseEvent, S extends BaseState> {
  /** Optional identifier for the machine. */
  id?: string;
  /** The initial state status. */
  initial: S['status'];
  /** The initial context value. */
  context: C;
  /** A map of state statuses to state node definitions. */
  states: {
    [Status in S['status']]: StateNode<C, E, S>;
  };
}

/**
 * A snapshot of the machine's current state.
 * @template C The context type.
 * @template S The state type.
 */
export interface MachineSnapshot<C, S extends BaseState> {
  /** The current state status string. */
  status: S['status'];
  /** The current context object. */
  context: C;
}
