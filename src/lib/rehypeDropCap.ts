import type { Root } from "hast";
import type { VFile } from "vfile";

export default function rehypeDropCap() {
  return (tree: Root, file: VFile) => {
    if (!file.path?.replaceAll("\\", "/").includes("src/content/blog/")) return;

    const paragraph = tree.children.find(node => node.type === "element");
    if (paragraph?.tagName !== "p") return;
    const text = paragraph.children[0];
    if (text?.type !== "text") return;

    // Float adjacent punctuation with the initial, outside its square frame.
    const opening = /^([“‘"']?)([A-ZÄÖÜ])([’']?)/u.exec(text.value);
    if (!opening) return;
    const [prefix, before, letter, after] = opening;
    text.value = text.value.slice(prefix.length);
    paragraph.children.unshift({
      type: "element",
      tagName: "span",
      properties: { className: ["drop-cap"] },
      children: [
        { type: "text", value: before },
        { type: "element", tagName: "span", properties: {}, children: [{ type: "text", value: letter }] },
        { type: "text", value: after },
      ],
    });
  };
}
