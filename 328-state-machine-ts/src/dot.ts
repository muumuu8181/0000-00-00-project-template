import { BaseEvent, BaseState, MachineConfig, Transition } from './types';

/**
 * Generates a Graphviz DOT string representation of the state machine.
 * This can be used to visualize the state machine's transitions and structure.
 *
 * @template C The context type.
 * @template E The event type.
 * @template S The state type.
 * @param config The machine configuration object.
 * @returns A string containing the DOT representation.
 */
export function toDot<C, E extends BaseEvent, S extends BaseState>(
  config: MachineConfig<C, E, S>
): string {
  const lines: string[] = [];
  lines.push('digraph StateMachine {');
  lines.push('  rankdir=LR;');
  lines.push('  node [shape=Mrecord];');

  // Initial state marker
  lines.push('  __initial__ [shape=point, width=0.2];');
  lines.push(`  __initial__ -> "${config.initial}";`);

  // Iterate over states
  Object.entries(config.states).forEach(([status, stateNode]) => {
    lines.push(`  "${status}" [label="${status}"];`);

    if (stateNode.on) {
      Object.entries(stateNode.on).forEach(([eventType, transitions]) => {
        const transitionArray = Array.isArray(transitions)
          ? transitions
          : [transitions];

        transitionArray.forEach((t) => {
          // Cast t to generic Transition to access properties safely
          const transition = t as Transition<C, E, S>;
          if (transition && transition.target) {
            let label = eventType;
            if (transition.guards && transition.guards.length > 0) {
              label += ' [?]';
            }
            lines.push(
              `  "${status}" -> "${transition.target}" [label="${label}"];`
            );
          }
        });
      });
    }
  });

  lines.push('}');
  return lines.join('\n');
}
