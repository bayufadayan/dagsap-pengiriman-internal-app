import "./UpdateMarkdown.css";

import ReactMarkdown from "react-markdown";

import { updateMarkdownOptions } from "../helper/updateMarkdownOptions";
import UpdateMarkdownLink from "./UpdateMarkdownLink";

export default function UpdateMarkdown({ children }) {
  return (
    <div className="update-markdown">
      <ReactMarkdown {...updateMarkdownOptions} components={{ a: UpdateMarkdownLink }}>
        {children ?? ""}
      </ReactMarkdown>
    </div>
  );
}
