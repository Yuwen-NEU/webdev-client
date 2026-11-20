"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { FaPencilAlt, FaPlusCircle, FaTrash } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";
import * as client from "./client";
import type { Todo } from "./client";

const errorText = (error: unknown) =>
  axios.isAxiosError(error)
    ? (error.response?.data?.message ?? error.message)
    : String(error);

export default function WorkingWithRemoteArraysAsync() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchTodos = async () => {
      setTodos(await client.fetchTodos());
    };
    fetchTodos();
  }, []);

  const createNewTodo = async () => {
    setTodos(await client.createNewTodo());
  };
  const postNewTodo = async () => {
    const newTodo = await client.postNewTodo({
      title: "New Posted Todo",
      completed: false,
    });
    setTodos([...todos, newTodo]);
  };
  const removeTodo = async (todo: Todo) => {
    setTodos(await client.removeTodo(todo));
  };
  const deleteTodo = async (todo: Todo) => {
    try {
      await client.deleteTodo(todo);
      setTodos(todos.filter((t) => t.id !== todo.id));
    } catch (error) {
      setErrorMessage(errorText(error));
    }
  };
  const editTodo = (todo: Todo) => {
    setTodos(todos.map((t) => (t.id === todo.id ? { ...todo, editing: true } : t)));
  };
  const updateTodo = async (todo: Todo) => {
    try {
      const { editing, ...saved } = todo; // editing is UI-only state
      void editing;
      await client.updateTodo(saved);
      setTodos(todos.map((t) => (t.id === todo.id ? todo : t)));
    } catch (error) {
      setErrorMessage(errorText(error));
    }
  };

  return (
    <div id="wd-asynchronous-arrays">
      <h3>Working with Arrays Asynchronously</h3>
      {errorMessage && (
        <p
          id="wd-todo-error-message"
          className="mb-2 rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}
      <h4 className="flex items-center gap-2">
        Todos
        <FaPlusCircle
          onClick={createNewTodo}
          id="wd-create-todo"
          className="cursor-pointer text-green-600"
          title="Create todo (GET)"
        />
        <FaPlusCircle
          onClick={postNewTodo}
          id="wd-post-todo"
          className="cursor-pointer text-blue-600"
          title="Post todo (POST)"
        />
      </h4>
      <ul className="m-0 max-w-xl list-none p-0">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="wd-async-todo mb-1 flex items-center justify-between rounded border border-neutral-200 px-3 py-1"
          >
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={(e) =>
                  updateTodo({ ...todo, completed: e.target.checked })
                }
              />
              {todo.editing ? (
                <input
                  className="rounded border border-neutral-300 px-2 py-0.5"
                  value={todo.title}
                  autoFocus
                  onChange={(e) =>
                    setTodos(
                      todos.map((t) =>
                        t.id === todo.id ? { ...todo, title: e.target.value } : t,
                      ),
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") updateTodo({ ...todo, editing: false });
                  }}
                />
              ) : (
                <span className={todo.completed ? "line-through" : ""}>
                  {todo.title}
                </span>
              )}
            </span>
            <span className="flex items-center gap-2">
              <FaPencilAlt
                onClick={() => editTodo(todo)}
                className="wd-edit-todo cursor-pointer text-blue-600"
                title="Edit (PUT on Enter)"
              />
              <FaTrash
                onClick={() => removeTodo(todo)}
                className="wd-remove-todo cursor-pointer text-red-600"
                title="Remove (GET /delete)"
              />
              <TiDelete
                onClick={() => deleteTodo(todo)}
                className="wd-delete-todo cursor-pointer text-2xl text-red-600"
                title="Delete (HTTP DELETE)"
              />
            </span>
          </li>
        ))}
      </ul>
      <hr />
    </div>
  );
}
