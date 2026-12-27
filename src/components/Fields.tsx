export function TextField(props: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}) {
  return (
    <label className="block text-sm font-bold text-ink-soft">
      {props.label}
      <input
        type="text"
        className="field mt-1 font-normal"
        value={props.value}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value)}
        onBlur={props.onBlur}
      />
    </label>
  );
}

export function MinutesField(props: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-bold text-ink-soft">
      {props.label}
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={1440}
        className="field !w-20 font-normal"
        value={props.value ?? ""}
        onChange={(e) => {
          const text = e.target.value;
          props.onChange(
            text === ""
              ? null
              : Math.min(1440, Math.max(0, Math.trunc(Number(text)))),
          );
        }}
      />
      分
    </label>
  );
}

export function MapLink(props: {
  href: string | null;
  icon: string;
  children: string;
}) {
  // 絵文字は飾りなので、読み上げには含めない
  const content = (
    <>
      <span aria-hidden="true">{props.icon}</span>
      {props.children}
    </>
  );
  if (!props.href) {
    return (
      <button type="button" className="btn" disabled>
        {content}
      </button>
    );
  }
  return (
    <a
      className="btn"
      href={props.href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  );
}
