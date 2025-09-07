export type TodoItem = { id: number; text: string; done: boolean };

export type RunState = {
  todos: Array<TodoItem>;
  notes: string;
  nextId: number;
};
