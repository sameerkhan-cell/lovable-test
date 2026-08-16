import type { Components } from 'react-markdown';

export const markdownProseClass =
  'prose prose-sm max-w-none dark:prose-invert prose-headings:font-semibold prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-pre:bg-muted prose-pre:text-foreground prose-code:text-primary prose-strong:font-bold prose-em:italic';

export const blockMarkdownComponents: Components = {
  strong: ({ children }) => <strong className="font-bold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  h1: ({ children }) => <h1 className="mb-1 mt-2 text-base font-bold">{children}</h1>,
  h2: ({ children }) => <h2 className="mb-1 mt-2 text-sm font-bold">{children}</h2>,
  ul: ({ children }) => <ul className="my-1 list-disc space-y-0.5 pl-4">{children}</ul>,
  ol: ({ children }) => <ol className="my-1 list-decimal space-y-0.5 pl-4">{children}</ol>,
  li: ({ children }) => <li>{children}</li>,
  code: ({ className, children }) => {
    const isBlock = Boolean(className);
    if (isBlock) {
      return (
        <code className={className}>
          {children}
        </code>
      );
    }
    return (
      <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-primary">
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="my-2 overflow-x-auto rounded-md bg-muted p-2 text-xs text-foreground">
      {children}
    </pre>
  ),
  img: ({ src, alt }) => (
    <img
      src={src}
      alt={alt ?? ''}
      className="my-2 max-h-48 rounded-lg object-cover"
    />
  ),
  a: ({ href, children }) => (
    <a href={href} className="underline underline-offset-2" target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
};

export const inlineMarkdownComponents: Components = {
  ...blockMarkdownComponents,
  p: ({ children }) => <span className="inline">{children}</span>,
  h1: ({ children }) => <span className="block text-base font-bold">{children}</span>,
  h2: ({ children }) => <span className="block text-sm font-bold">{children}</span>,
  ul: ({ children }) => <ul className="my-1 list-disc space-y-0.5 pl-4">{children}</ul>,
  ol: ({ children }) => <ol className="my-1 list-decimal space-y-0.5 pl-4">{children}</ol>,
  pre: ({ children }) => (
    <pre className="my-2 block overflow-x-auto rounded-md bg-muted p-2 text-xs text-foreground">
      {children}
    </pre>
  ),
};
