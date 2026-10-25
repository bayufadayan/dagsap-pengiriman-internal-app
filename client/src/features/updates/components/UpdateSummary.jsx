import "./UpdateSummary.css";

import { getContentSections } from "../helper/updatesHelper";

export default function UpdateSummary({ content }) {
  return (
    <div className="update-summary">
      {getContentSections(content).map(({ key, label }) => (
        <div key={key}>
          {key !== "general" && <strong>Untuk {label}</strong>}
          <p>{content[key].summary}</p>
        </div>
      ))}
    </div>
  );
}
