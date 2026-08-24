'use client';

import { RichText } from '@payloadcms/richtext-lexical/react';

type LexicalContentProps = {
  data: Record<string, unknown>;
};

export function LexicalContent({ data }: LexicalContentProps) {
  return <RichText data={data as never} />;
}
