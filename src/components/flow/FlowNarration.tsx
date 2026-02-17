interface FlowNarrationProps {
  text: string;
  title?: string;
}

export function FlowNarration({ text, title = "What you're seeing" }: FlowNarrationProps) {
  return (
    <div className="flow-narration" role="status" aria-live="polite">
      <div className="flow-narration-title">{title}</div>
      <div className="flow-narration-text">{text}</div>
    </div>
  );
}
