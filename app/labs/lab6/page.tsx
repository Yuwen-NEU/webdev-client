import ConnectionStatus from "./Connection";
import Lab6Todos from "./Todos";
import Lab6Users from "./Users";

export default function Lab6() {
  return (
    <div id="wd-lab6">
      <h2>Lab 6</h2>
      <p>
        Programming MongoDB with Mongoose. These demos call the Express server
        at <code>NEXT_PUBLIC_HTTP_SERVER</code>.
      </p>
      <ConnectionStatus />
      <Lab6Todos />
      <Lab6Users />
    </div>
  );
}
