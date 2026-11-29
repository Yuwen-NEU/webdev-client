import ModuleEditor from "./ModuleEditor";
import { useIsEditor } from "../../../account/roles";

export default function ModulesControls() {
  const canEdit = useIsEditor();
  return (
    <div
      id="wd-modules-controls"
      className="mb-3 flex flex-wrap items-center justify-end gap-2"
    >
      <button
        type="button"
        id="wd-collapse-all"
        className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
      >
        Collapse All
      </button>
      <button
        type="button"
        id="wd-view-progress"
        className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
      >
        View Progress
      </button>
      {canEdit && (
        <select
          defaultValue="publish-all"
          id="wd-publish-all"
          className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
        >
          <option value="publish-all">Publish All</option>
          <option value="unpublish-all">Unpublish All</option>
        </select>
      )}
      {canEdit && <ModuleEditor />}
    </div>
  );
}
