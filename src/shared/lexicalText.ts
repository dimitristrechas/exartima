export type LexicalNode = {
  type?: string;
  text?: string;
  children?: LexicalNode[];
  [key: string]: unknown;
};

export type LexicalDoc = {
  root?: LexicalNode;
};

function extractNodeText(node: LexicalNode): string {
  if (typeof node.text === 'string') {
    return node.text;
  }

  if (Array.isArray(node.children)) {
    return node.children.map(extractNodeText).join('');
  }

  return '';
}

export function lexicalText(content: LexicalDoc): string {
  const root = content.root;
  if (!root || !Array.isArray(root.children)) {
    return '';
  }

  return root.children.map(extractNodeText).join(' ').replace(/\s+/g, ' ').trim();
}
