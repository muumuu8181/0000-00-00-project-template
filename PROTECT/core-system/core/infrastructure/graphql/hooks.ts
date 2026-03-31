import { gql } from '@apollo/client';
import { useQuery, useMutation, useSubscription } from '@apollo/client/react';
import { StepRecord, StepRecordInput } from './types';

// --- Documents ---

export const GET_STEP_RECORDS = gql`
  query GetStepRecords($limit: Int, $offset: Int) {
    stepRecords(limit: $limit, offset: $offset) {
      id
      date
      count
      note
      timestamp
    }
  }
`;

export const ADD_STEP_RECORD = gql`
  mutation AddStepRecord($input: StepRecordInput!) {
    addStepRecord(input: $input) {
      id
      date
      count
      note
      timestamp
    }
  }
`;

export const STEP_RECORD_ADDED = gql`
  subscription StepRecordAdded {
    stepRecordAdded {
      id
      date
      count
      note
      timestamp
    }
  }
`;

// --- Hooks ---

export const useStepRecords = (limit = 10, offset = 0) => {
  return useQuery<{ stepRecords: StepRecord[] }>(GET_STEP_RECORDS, {
    variables: { limit, offset },
    // Caching Strategy: Stale-While-Revalidate pattern via network-only or cache-first (default)
    fetchPolicy: 'cache-and-network',
  });
};

export const useAddStepRecord = () => {
  return useMutation<{ addStepRecord: StepRecord }, { input: StepRecordInput }>(ADD_STEP_RECORD, {
    // Optimistic Update Implementation
    update(cache, { data: { addStepRecord } }) {
      cache.modify({
        fields: {
          stepRecords(existingStepRecords = []) {
            const newStepRecordRef = cache.writeFragment({
              data: addStepRecord,
              fragment: gql`
                fragment NewStepRecord on StepRecord {
                  id
                  date
                  count
                  note
                  timestamp
                }
              `
            });
            return [...existingStepRecords, newStepRecordRef];
          }
        }
      });
    }
  });
};

export const useStepRecordUpdates = () => {
  return useSubscription<{ stepRecordAdded: StepRecord }>(STEP_RECORD_ADDED, {
    onData: ({ client, data }) => {
      // Handle subscription data, e.g., update cache or notify user
      const newRecord = data.data?.stepRecordAdded;
      if (newRecord) {
         client.cache.modify({
            fields: {
               stepRecords(existing = []) {
                  const newRef = client.cache.writeFragment({
                     data: newRecord,
                     fragment: gql`
                        fragment SubStepRecord on StepRecord {
                           id
                           date
                           count
                           note
                           timestamp
                        }
                     `
                  });
                  return [...existing, newRef];
               }
            }
         });
      }
    }
  });
};
