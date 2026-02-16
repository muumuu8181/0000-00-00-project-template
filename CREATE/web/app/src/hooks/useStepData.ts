import { useState, useEffect } from 'react';
import { StepRecord } from '../types';
import { processDailyData, DailyStepData } from '../utils/dataProcessing';

export const useStepData = () => {
  const [data, setData] = useState<StepRecord[]>([]);
  const [dailyData, setDailyData] = useState<DailyStepData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let dbRef: any;
    let authUnsubscribe: any;
    let isMounted = true;

    const handleData = (snapshot: any) => {
      if (!isMounted) return;
      const val = snapshot.val();
      if (val) {
        const records = Object.entries(val).map(([key, value]: [string, any]) => ({
          id: key,
          ...value
        }));
        setData(records);
        setDailyData(processDailyData(records));
      } else {
        setData([]);
        setDailyData([]);
      }
      setLoading(false);
    };

    const checkAuth = () => {
      // Use window.firebase directly as window.auth might not be exposed
      // Also check if firebase app is initialized
      if (!window.firebase || !window.firebase.auth || !window.firebase.apps || !window.firebase.apps.length) {
        console.log('UseStepData: Waiting for Firebase...', {
            hasFirebase: !!window.firebase,
            hasAuth: !!(window.firebase && window.firebase.auth),
            apps: window.firebase && window.firebase.apps ? window.firebase.apps.length : 0
        });
        if (isMounted) setTimeout(checkAuth, 200);
        return;
      }

      console.log('UseStepData: Firebase ready. Subscribing to auth.');

      const auth = window.firebase.auth();
      const database = window.firebase.database();

      authUnsubscribe = auth.onAuthStateChanged((user: any) => {
        if (!isMounted) return;

        if (!user) {
          setData([]);
          setDailyData([]);
          setLoading(false);
          return;
        }

        try {
          // Unsubscribe from previous ref if any
          if (dbRef) dbRef.off('value', handleData);

          dbRef = database.ref(`users/${user.uid}/step_records`);
          dbRef.on('value', handleData, (err: any) => {
            if (isMounted) {
              console.error(err);
              setError(err.message);
              setLoading(false);
            }
          });
        } catch (e: any) {
          if (isMounted) {
            console.error(e);
            setError(e.message);
            setLoading(false);
          }
        }
      });
    };

    checkAuth();

    return () => {
      isMounted = false;
      if (authUnsubscribe) authUnsubscribe();
      if (dbRef) dbRef.off('value', handleData);
    };
  }, []);

  return { data, dailyData, loading, error };
};
