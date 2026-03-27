import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Exercise {
  id: string;
  date: string; // YYYY-MM-DD
  type: string;
  duration: number; // minutes
  calories: number;
  note?: string;
}

export interface Goals {
  dailySteps: number;
  dailyCalories: number;
}

interface FitnessContextType {
  exercises: Exercise[];
  goals: Goals;
  todaysSteps: number;
  addExercise: (exercise: Omit<Exercise, 'id'>) => void;
  updateGoals: (newGoals: Goals) => void;
  updateSteps: (steps: number) => void;
  getDailySummary: (date: string) => { totalCalories: number, totalDuration: number, steps: number };
}

const FitnessContext = createContext<FitnessContextType | undefined>(undefined);

export const FitnessProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [goals, setGoals] = useState<Goals>({ dailySteps: 8000, dailyCalories: 2000 });
  const [todaysSteps, setTodaysSteps] = useState<number>(0);

  useEffect(() => {
    const loadedExercises = localStorage.getItem('fitness_exercises');
    if (loadedExercises) {
      setExercises(JSON.parse(loadedExercises));
    }
    const loadedGoals = localStorage.getItem('fitness_goals');
    if (loadedGoals) {
      setGoals(JSON.parse(loadedGoals));
    }
    const loadedSteps = localStorage.getItem('fitness_steps');
    if (loadedSteps) {
        setTodaysSteps(Number(loadedSteps));
    }
  }, []);

  const addExercise = (exercise: Omit<Exercise, 'id'>) => {
    const newExercise = { ...exercise, id: Date.now().toString() };
    const updatedExercises = [...exercises, newExercise];
    setExercises(updatedExercises);
    localStorage.setItem('fitness_exercises', JSON.stringify(updatedExercises));
  };

  const updateGoals = (newGoals: Goals) => {
    setGoals(newGoals);
    localStorage.setItem('fitness_goals', JSON.stringify(newGoals));
  };

  const updateSteps = (steps: number) => {
      setTodaysSteps(steps);
      localStorage.setItem('fitness_steps', steps.toString());
  }

  const getDailySummary = (date: string) => {
    const daysExercises = exercises.filter(ex => ex.date === date);
    const totalCalories = daysExercises.reduce((sum, ex) => sum + ex.calories, 0);
    const totalDuration = daysExercises.reduce((sum, ex) => sum + ex.duration, 0);
    return {
        totalCalories,
        totalDuration,
        steps: date === new Date().toISOString().split('T')[0] ? todaysSteps : 0
    };
  };

  return (
    <FitnessContext.Provider value={{ exercises, goals, todaysSteps, addExercise, updateGoals, updateSteps, getDailySummary }}>
      {children}
    </FitnessContext.Provider>
  );
};

export const useFitnessData = () => {
  const context = useContext(FitnessContext);
  if (!context) {
    throw new Error('useFitnessData must be used within a FitnessProvider');
  }
  return context;
};
