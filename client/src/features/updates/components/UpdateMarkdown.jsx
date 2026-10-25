import "./UpdateMarkdown.css";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import UpdateMarkdownLink from "./UpdateMarkdownLink";

export default function UpdateMarkdown({ children }) {
  return (
    <div className="update-markdown">
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        disallowedElements={["img", "input"]}
        components={{ a: UpdateMarkdownLink }}
      >
        {children ?? ""}
      </ReactMarkdown>
    </div>
  );
}
