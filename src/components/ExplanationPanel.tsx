import type { ReactNode } from 'react';

interface ExplanationPanelProps {
  title: string;
  children: ReactNode;
  callout?: string;
}

export function ExplanationPanel({ title, children, callout }: ExplanationPanelProps) {
  return (
    <div className="explanation-panel">
      <h3 className="explanation-title">{title}</h3>
      <div className="explanation-body">{children}</div>
      {callout && (
        <div className="explanation-callout">
          <span className="callout-icon">&#9432;</span>
          <span>{callout}</span>
        </div>
      )}
    </div>
  );
}
