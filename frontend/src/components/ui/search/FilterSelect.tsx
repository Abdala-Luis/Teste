  import { Select, SelectOption } from "./../forms/Select";

  export interface FilterSelectProps {
    label?: string;
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
    className?: string;
  }

  /** Select de filtro usado ao lado da pesquisa (ex: "Todas as Unidades Orgânicas"). */
  export function FilterSelect({ label, value, onChange, options, placeholder, className }: FilterSelectProps) {
    return (
      <Select
        label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={options}
        placeholder={placeholder}
        className={className}
      />
    );
  }
