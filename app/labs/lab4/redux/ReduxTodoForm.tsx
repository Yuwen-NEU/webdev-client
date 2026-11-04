import { useDispatch } from "react-redux";
import { addTodo, updateTodo } from "./todosReducer";

export const DEFAULT_REDUX_TITLE = "Learn Mongo";

export default function ReduxTodoForm({
  title,
  setTitle,
  editingId,
  setEditingId,
}: {
  title: string;
  setTitle: (title: string) => void;
  editingId: string | null;
  setEditingId: (id: string | null) => void;
}) {
  const dispatch = useDispatch();
  const save = () => {
    if (editingId) {
      dispatch(updateTodo({ id: editingId, title }));
      setEditingId(null);
    } else {
      dispatch(addTodo(title));
    }
    setTitle(DEFAULT_REDUX_TITLE);
  };
  return (
    <div id="wd-redux-todo-form" className="mb-2 flex flex-wrap gap-2">
      <input
        id="wd-redux-todo-title"
        className="rounded border border-neutral-300 px-2 py-1"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button
        type="button"
        id="wd-redux-add-todo"
        className="rounded bg-green-600 px-3 py-1.5 text-sm text-white"
        onClick={save}
      >
        {editingId ? "Update" : "Add"}
      </button>
    </div>
  );
}
