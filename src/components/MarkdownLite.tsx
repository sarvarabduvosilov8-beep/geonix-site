import { useMemo } from 'react';

export default function MarkdownLite({ text }: { text: string }) {
  const html = useMemo(() => {
    let t = text || '';
    t = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/\n/g, '<br/>');
    return t;
  }, [text]);
  return <div className="md-lite" dangerouslySetInnerHTML={{ __html: html }} />;
}
