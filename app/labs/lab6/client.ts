import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;
const USERS_API = `${HTTP_SERVER}/api/users`;
// Changing users needs the session cookie: the server only lets faculty-side
// roles (FACULTY, TA, ADMIN) create, edit, or delete other users.
const axiosWithCredentials = axios.create({ withCredentials: true });

export type Todo = { _id: string; title: string; completed: boolean };
export type Lab6User = {
  _id: string;
  username?: string;
  firstName: string;
  lastName: string;
  email?: string;
  role: string;
  loginId?: string;
  section?: string;
};

// §6.2.2 connection status
export const fetchLab6Status = async () => {
  const { data } = await axios.get(`${HTTP_SERVER}/lab6/status`);
  return data;
};

// §6.2.5 todos CRUD
export const fetchTodos = async (completed?: boolean): Promise<Todo[]> => {
  const url =
    completed === undefined ? TODOS_API : `${TODOS_API}?completed=${completed}`;
  const { data } = await axios.get(url);
  return data;
};
export const fetchTodoById = async (id: string): Promise<Todo> => {
  const { data } = await axios.get(`${TODOS_API}/${id}`);
  return data;
};
export const createTodo = async (todo: Partial<Todo>): Promise<Todo> => {
  const { data } = await axios.post(TODOS_API, todo);
  return data;
};
export const updateTodo = async (id: string, todo: Partial<Todo>) => {
  const { data } = await axios.put(`${TODOS_API}/${id}`, todo);
  return data;
};
export const deleteTodo = async (id: string) => {
  const { data } = await axios.delete(`${TODOS_API}/${id}`);
  return data;
};

// §6.2.6 users APIs
export const findAllUsers = async (): Promise<Lab6User[]> => {
  const { data } = await axios.get(USERS_API);
  return data;
};
export const findUsersByRole = async (role: string): Promise<Lab6User[]> => {
  const { data } = await axios.get(`${USERS_API}?role=${role}`);
  return data;
};
export const findUsersByPartialName = async (
  name: string,
): Promise<Lab6User[]> => {
  const { data } = await axios.get(
    `${USERS_API}?name=${encodeURIComponent(name)}`,
  );
  return data;
};
export const findUserById = async (id: string): Promise<Lab6User> => {
  const { data } = await axios.get(`${USERS_API}/${id}`);
  return data;
};
export const createUser = async (
  user: Partial<Lab6User> & { password: string },
) => {
  const { data } = await axiosWithCredentials.post(USERS_API, user);
  return data as Lab6User;
};
export const updateUser = async (user: Lab6User) => {
  const { data } = await axiosWithCredentials.put(
    `${USERS_API}/${user._id}`,
    user,
  );
  return data;
};
export const deleteUser = async (id: string) => {
  const { data } = await axiosWithCredentials.delete(`${USERS_API}/${id}`);
  return data;
};
