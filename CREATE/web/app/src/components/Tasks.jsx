import React, { useState, useEffect } from 'react';
import { database } from '../firebase';
import { ref, push, onValue, remove } from 'firebase/database';

const Tasks = ({ user, onSelectTask, activeTaskId }) => {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    if (!user) {
        setTasks([]);
        return;
    }
    const tasksRef = ref(database, `users/${user.uid}/tasks`);
    const unsubscribe = onValue(tasksRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const taskList = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value,
        }));
        setTasks(taskList);
      } else {
        setTasks([]);
      }
    });
    return () => unsubscribe();
  }, [user]);

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim() || !user) return;
    const tasksRef = ref(database, `users/${user.uid}/tasks`);
    push(tasksRef, {
      title: newTask,
      createdAt: new Date().toISOString(),
    });
    setNewTask('');
  };

  const deleteTask = (id) => {
    if (!user) return;
    const taskRef = ref(database, `users/${user.uid}/tasks/${id}`);
    remove(taskRef);
    if (activeTaskId === id) onSelectTask(null);
  };

  if (!user) return <p>タスクを管理するにはログインしてください。</p>;

  return (
    <div className="tasks-container" style={{ margin: '20px 0', border: '1px solid #ddd', padding: '15px', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
      <h3>タスク</h3>
      <form onSubmit={addTask} style={{ display: 'flex', marginBottom: '15px' }}>
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="新しいタスク..."
          style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        <button type="submit" style={{ marginLeft: '10px', padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>追加</button>
      </form>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tasks.length === 0 && <li style={{color: '#666', textAlign: 'center'}}>タスクはまだありません。</li>}
        {tasks.map((task) => (
          <li key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid #eee', backgroundColor: activeTaskId === task.id ? '#e6f7ff' : 'transparent', borderRadius: '4px', marginBottom: '5px' }}>
            <span
                onClick={() => onSelectTask(task.id === activeTaskId ? null : task.id)}
                style={{ cursor: 'pointer', flex: 1, fontWeight: activeTaskId === task.id ? 'bold' : 'normal', display: 'flex', alignItems: 'center' }}
            >
                {activeTaskId === task.id && <span style={{marginRight: '5px'}}>🔹</span>}
                {task.title}
            </span>
            <button onClick={() => deleteTask(task.id)} style={{ color: '#dc3545', background: 'none', border: '1px solid #dc3545', borderRadius: '4px', padding: '2px 8px', cursor: 'pointer', fontSize: '0.8rem' }}>削除</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Tasks;
