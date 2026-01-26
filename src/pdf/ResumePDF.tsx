import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  Link,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import type {
  Root,
  Content,
  Heading,
  Paragraph,
  List,
  ListItem,
  Strong,
  Emphasis,
  Delete,
  Link as MdLink,
  Text as MdText,
  InlineCode,
} from 'mdast';

// Register iA Writer Quattro fonts
const fontDir = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../node_modules/iA-Fonts/iA Writer Quattro/Static'
);

Font.register({
  family: 'iA Writer Quattro',
  fonts: [
    { src: join(fontDir, 'iAWriterQuattroS-Regular.ttf'), fontWeight: 400 },
    { src: join(fontDir, 'iAWriterQuattroS-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
    { src: join(fontDir, 'iAWriterQuattroS-Bold.ttf'), fontWeight: 700 },
    { src: join(fontDir, 'iAWriterQuattroS-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' },
  ],
});

// === CONFIGURATION ===
const BODY_SIZE = 9;
const LARGE_SIZE = BODY_SIZE * 2;
const LINE_HEIGHT = 1.5;
const SHOW_GRID = false;

const colors = {
  black: '#1a1a1a',
  text: '#333333',
  muted: '#8a9199',
  accent: '#009fda',
  grid: '#ff0000',
  rainbow: ['#F79533', '#F37055', '#EF4E7B', '#A166AB', '#5073B8', '#1098AD', '#07B39B', '#6DBA82'],
};

// Typography calculations
const charWidth = BODY_SIZE * 0.55;
const columnChars = 70;
const columnWidth = columnChars * charWidth;
const markerChars = 4;
const markerWidth = markerChars * charWidth;
const indentChars = 2;
const indentWidth = indentChars * charWidth;

// A4: 595.28 × 841.89 pt
const pageWidth = 595.28;
const rightMargin = 40;
const leftMargin = pageWidth - columnWidth - markerWidth - rightMargin;
const baselineHeight = BODY_SIZE * LINE_HEIGHT;

const styles = StyleSheet.create({
  page: {
    fontFamily: 'iA Writer Quattro',
    fontSize: BODY_SIZE,
    lineHeight: LINE_HEIGHT,
    paddingTop: 40,
    paddingBottom: 36,
    paddingLeft: leftMargin + markerWidth,
    paddingRight: rightMargin,
    color: colors.text,
    position: 'relative',
  },

  // Vertical grid overlay (debug)
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gridLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 0.5,
    backgroundColor: colors.grid,
  },

  // Header
  header: {
    marginBottom: baselineHeight,
  },
  introText: {
    fontSize: LARGE_SIZE,
    lineHeight: LINE_HEIGHT,
    color: colors.text,
  },
  introTextBold: {
    fontSize: LARGE_SIZE,
    lineHeight: LINE_HEIGHT,
    fontWeight: 700,
    color: colors.black,
  },
  strikeText: {
    color: colors.muted,
    textDecoration: 'line-through',
  },
  rainbow: {
    fontWeight: 700,
  },

  // Headings
  headingContainer: {
    flexDirection: 'row',
    marginTop: baselineHeight,
    marginBottom: baselineHeight * 0.25,
  },
  headingContainerFirst: {
    marginTop: 0,
  },
  headingMarker: {
    width: leftMargin + markerWidth - charWidth,
    marginLeft: -(leftMargin + markerWidth),
    marginRight: charWidth,
    color: colors.muted,
    fontSize: BODY_SIZE,
    fontWeight: 400,
    textAlign: 'right',
  },
  h2Text: {
    fontSize: BODY_SIZE,
    fontWeight: 700,
    color: colors.black,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  h3Text: {
    fontSize: BODY_SIZE,
    fontWeight: 700,
    color: colors.black,
    flex: 1,
  },

  // Paragraph
  paragraph: {
    marginTop: baselineHeight * 0.15,
    marginBottom: 0,
  },
  paragraphText: {
    fontSize: BODY_SIZE,
    color: colors.text,
  },

  // List
  list: {
    marginTop: baselineHeight * 0.15,
    marginLeft: indentWidth,
  },
  listItem: {
    flexDirection: 'row',
    marginTop: baselineHeight * 0.2,
  },
  listMarker: {
    width: indentWidth,
    marginLeft: -indentWidth,
    color: colors.muted,
    fontSize: BODY_SIZE,
    textAlign: 'left',
  },
  listContent: {
    flex: 1,
  },
  listText: {
    fontSize: BODY_SIZE,
    color: colors.text,
  },

  // Inline styles
  marker: {
    color: colors.muted,
    fontWeight: 400,
  },
  bold: {
    fontWeight: 700,
    color: colors.black,
  },
  italic: {
    fontStyle: 'italic',
  },
  strike: {
    color: colors.muted,
    textDecoration: 'line-through',
  },
  link: {
    color: colors.accent,
    textDecoration: 'none',
  },
  linkUrl: {
    color: colors.accent,
    textDecoration: 'underline',
  },
  code: {
    color: colors.muted,
  },

  // Horizontal rule
  hr: {
    marginTop: baselineHeight,
    marginBottom: 0,
    color: colors.muted,
    fontSize: BODY_SIZE,
  },
});

// === VERTICAL GRID (debug) ===
const VerticalGrid = () => {
  if (!SHOW_GRID) return null;

  const contentStart = leftMargin + markerWidth;
  const contentEnd = contentStart + columnWidth;

  return (
    <View style={styles.gridOverlay}>
      <View style={[styles.gridLineVertical, { left: contentStart }]} />
      <View style={[styles.gridLineVertical, { left: contentEnd }]} />
    </View>
  );
};

// === MARKDOWN RENDERER ===

function renderInlineContent(nodes: Content[]): React.ReactNode[] {
  return nodes.map((node, i) => {
    switch (node.type) {
      case 'text':
        return <Text key={i}>{(node as MdText).value}</Text>;

      case 'strong':
        return (
          <Text key={i}>
            <Text style={styles.marker}>**</Text>
            <Text style={styles.bold}>{renderInlineContent((node as Strong).children)}</Text>
            <Text style={styles.marker}>**</Text>
          </Text>
        );

      case 'emphasis':
        return (
          <Text key={i}>
            <Text style={styles.marker}>*</Text>
            <Text style={styles.italic}>{renderInlineContent((node as Emphasis).children)}</Text>
            <Text style={styles.marker}>*</Text>
          </Text>
        );

      case 'delete':
        return (
          <Text key={i}>
            <Text style={styles.marker}>~~</Text>
            <Text style={styles.strike}>{renderInlineContent((node as Delete).children)}</Text>
            <Text style={styles.marker}>~~</Text>
          </Text>
        );

      case 'link': {
        const link = node as MdLink;
        return (
          <Text key={i}>
            <Text style={styles.marker}>[</Text>
            <Link src={link.url} style={styles.link}>{renderInlineContent(link.children)}</Link>
            <Text style={styles.marker}>](</Text>
            <Text style={styles.linkUrl}>{link.url}</Text>
            <Text style={styles.marker}>)</Text>
          </Text>
        );
      }

      case 'inlineCode':
        return (
          <Text key={i} style={styles.code}>`{(node as InlineCode).value}`</Text>
        );

      case 'break':
        return <Text key={i}>{'\n'}</Text>;

      default:
        return null;
    }
  });
}

let isFirstH2 = true;

function renderNode(node: Content, index: number): React.ReactNode {
  switch (node.type) {
    case 'heading': {
      const heading = node as Heading;
      const marker = '#'.repeat(heading.depth) + ' ';

      if (heading.depth === 2) {
        const isFirst = isFirstH2;
        isFirstH2 = false;
        return (
          <View key={index} style={isFirst ? [styles.headingContainer, styles.headingContainerFirst] : styles.headingContainer}>
            <Text style={styles.headingMarker}>{marker}</Text>
            <Text style={styles.h2Text}>{renderInlineContent(heading.children)}</Text>
          </View>
        );
      }

      return (
        <View key={index} style={styles.headingContainer}>
          <Text style={styles.headingMarker}>{marker}</Text>
          <Text style={styles.h3Text}>{renderInlineContent(heading.children)}</Text>
        </View>
      );
    }

    case 'paragraph': {
      const para = node as Paragraph;
      return (
        <View key={index} style={styles.paragraph}>
          <Text style={styles.paragraphText}>{renderInlineContent(para.children)}</Text>
        </View>
      );
    }

    case 'list': {
      const list = node as List;
      return (
        <View key={index} style={styles.list}>
          {list.children.map((item, i) => renderListItem(item, i))}
        </View>
      );
    }

    case 'thematicBreak':
      return <Text key={index} style={styles.hr}>---</Text>;

    default:
      return null;
  }
}

function renderListItem(item: ListItem, index: number): React.ReactNode {
  return (
    <View key={index} style={styles.listItem}>
      <Text style={styles.listMarker}>- </Text>
      <View style={styles.listContent}>
        {item.children.map((child, i) => {
          if (child.type === 'paragraph') {
            return (
              <Text key={i} style={styles.listText}>
                {renderInlineContent((child as Paragraph).children)}
              </Text>
            );
          }
          if (child.type === 'list') {
            return (
              <View key={i} style={{ marginTop: 2, marginLeft: 0 }}>
                {(child as List).children.map((nestedItem, j) => renderListItem(nestedItem, j))}
              </View>
            );
          }
          return null;
        })}
      </View>
    </View>
  );
}

function renderMarkdown(content: string): React.ReactNode[] {
  isFirstH2 = true;
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .parse(content) as Root;

  return tree.children.map((node, i) => renderNode(node, i)).filter(Boolean);
}

// === RAINBOW TEXT ===
const RainbowText = ({ text, includeMarkers = true }: { text: string; includeMarkers?: boolean }) => {
  const fullText = includeMarkers ? `**${text}**` : text;
  const chars = fullText.split('');

  return (
    <Text style={styles.rainbow}>
      {chars.map((char, i) => (
        <Text key={i} style={{ color: colors.rainbow[i % colors.rainbow.length] }}>
          {char}
        </Text>
      ))}
    </Text>
  );
};

// === HEADER ===
const Header = () => (
  <View style={styles.header}>
    <View>
      <Text style={styles.introText}>{'\n'}Hi, I'm</Text>
    </View>
    <View>
      <Text style={styles.introTextBold}>Marijn van der Werf.</Text>
    </View>
    <View>
      <Text style={styles.introText}>
        I'm a{' '}
        <Text style={styles.marker}>~~</Text>
        <Text style={styles.strikeText}>designer</Text>
        <Text style={styles.marker}>~~</Text>
        {' '}
        <Text style={styles.marker}>~~</Text>
        <Text style={styles.strikeText}>developer</Text>
        <Text style={styles.marker}>~~</Text>
        {'\n'}
        <RainbowText text="unicorn" />
        {'\n '}
      </Text>
    </View>
  </View>
);

// === DOCUMENT ===
interface ResumePDFProps {
  cvContent: string;
}

export const ResumePDF = ({ cvContent }: ResumePDFProps) => (
  <Document title="Marijn van der Werf - Resume" author="Marijn van der Werf">
    <Page size="A4" style={styles.page}>
      <VerticalGrid />
      <Header />
      {renderMarkdown(cvContent)}
    </Page>
  </Document>
);

export default ResumePDF;
