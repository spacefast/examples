import { StatusCheck } from "../../components/StatusCheck";

export const metadata = {
  title: "Status",
  description: "Checks the list and its database through GET /api/status.",
};

export default function Status() {
  return (
    <main>
      <h1>Status</h1>
      <p>
        This page asks <a href="/api/status">/api/status</a>, which counts the items in the database
        on every request.
      </p>
      <StatusCheck />
    </main>
  );
}
