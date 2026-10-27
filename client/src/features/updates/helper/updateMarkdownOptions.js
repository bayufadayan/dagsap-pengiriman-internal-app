import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";

const schema = {
  ...defaultSchema,
  tagNames: [...defaultSchema.tagNames, "video", "source"],
  attributes: {
    ...defaultSchema.attributes,
    video: [
      "src",
      "poster",
      "controls",
      "autoPlay",
      "muted",
      "loop",
      "playsInline",
      ["preload", "none", "metadata", "auto"],
      "width",
      "height",
    ],
    source: ["src", "type"],
  },
  protocols: {
    ...defaultSchema.protocols,
    src: ["http", "https"],
    poster: ["http", "https"],
  },
};

export const updateMarkdownOptions = {
  remarkPlugins: [remarkGfm],
  rehypePlugins: [rehypeRaw, [rehypeSanitize, schema]],
};
