/**
 * Custom rehype plugin that renders markdown with visible syntax markers.
 * Lists show "- " sticking out, headers show "#" markers, and
 * bold/italic/strikethrough show their actual markers.
 */

import type { Root, Element, Text, ElementContent } from "hast";
import { visit } from "unist-util-visit";

// Helper to create a marker span that sticks out to the left
function createMarkerSpan(marker: string): Element {
  return {
    type: "element",
    tagName: "span",
    properties: { className: ["marker"] },
    children: [{ type: "text", value: marker }],
  };
}

// Helper to wrap text with inline markers (for bold, italic, strikethrough)
function wrapWithMarkers(
  children: ElementContent[],
  openMarker: string,
  closeMarker: string
): ElementContent[] {
  return [
    {
      type: "element",
      tagName: "span",
      properties: { className: ["syntax-marker"] },
      children: [{ type: "text", value: openMarker }],
    },
    ...children,
    {
      type: "element",
      tagName: "span",
      properties: { className: ["syntax-marker"] },
      children: [{ type: "text", value: closeMarker }],
    },
  ];
}

export function markdownSyntaxPlugin() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      // Handle headings - add # markers
      if (/^h[1-6]$/.test(node.tagName)) {
        const level = parseInt(node.tagName[1]);
        const marker = "#".repeat(level) + " ";

        // Wrap in a container div for the hanging marker effect
        const container: Element = {
          type: "element",
          tagName: "div",
          properties: { className: [`heading-${level}`, "heading-container"] },
          children: [createMarkerSpan(marker), ...node.children],
        };

        if (parent && typeof index === "number") {
          (parent.children as ElementContent[])[index] = container;
        }
      }

      // Handle list items - add "- " marker
      if (node.tagName === "li") {
        node.properties = node.properties || {};
        node.properties.className = [
          ...((node.properties.className as string[]) || []),
          "list-item",
        ];
        node.children = [createMarkerSpan("- "), ...node.children];
      }

      // Handle unordered lists
      if (node.tagName === "ul") {
        node.properties = node.properties || {};
        node.properties.className = [
          ...((node.properties.className as string[]) || []),
          "custom-list",
        ];
      }


      // Handle strong/bold - wrap with **
      if (node.tagName === "strong") {
        node.children = wrapWithMarkers(
          node.children as ElementContent[],
          "**",
          "**"
        );
      }

      // Handle em/italic - wrap with *
      if (node.tagName === "em") {
        node.children = wrapWithMarkers(
          node.children as ElementContent[],
          "*",
          "*"
        );
      }

      // Handle del/strikethrough - wrap with ~~
      if (node.tagName === "del") {
        node.children = wrapWithMarkers(
          node.children as ElementContent[],
          "~~",
          "~~"
        );
      }

      // Handle horizontal rules - show as ---
      if (node.tagName === "hr") {
        const hrContainer: Element = {
          type: "element",
          tagName: "div",
          properties: { className: ["hr-container"] },
          children: [{ type: "text", value: "---" }],
        };

        if (parent && typeof index === "number") {
          (parent.children as ElementContent[])[index] = hrContainer;
        }
      }

      // Handle hard breaks - show backslash before br
      if (node.tagName === "br") {
        const brContainer: Element = {
          type: "element",
          tagName: "span",
          properties: { className: ["hard-break"] },
          children: [
            {
              type: "element",
              tagName: "span",
              properties: { className: ["syntax-marker"] },
              children: [{ type: "text", value: "\\" }],
            },
            {
              type: "element",
              tagName: "br",
              properties: {},
              children: [],
            },
          ],
        };

        if (parent && typeof index === "number") {
          (parent.children as ElementContent[])[index] = brContainer;
        }
      }

      // Handle links - show [text](url) format
      if (node.tagName === "a") {
        const href = (node.properties?.href as string) || "";
        const linkChildren = node.children;

        node.children = [
          {
            type: "element",
            tagName: "span",
            properties: { className: ["syntax-marker"] },
            children: [{ type: "text", value: "[" }],
          },
          ...linkChildren,
          {
            type: "element",
            tagName: "span",
            properties: { className: ["syntax-marker"] },
            children: [{ type: "text", value: "](" }],
          },
          {
            type: "element",
            tagName: "span",
            properties: { className: ["link-url"] },
            children: [{ type: "text", value: href }],
          },
          {
            type: "element",
            tagName: "span",
            properties: { className: ["syntax-marker"] },
            children: [{ type: "text", value: ")" }],
          },
        ];
      }
    });
  };
}
