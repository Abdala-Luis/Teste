"use client";

import { useState, type ChangeEvent, type KeyboardEvent } from "react";
import { Input } from "@/components/ui/forms/Input";
import Icon from "@/components/ui/Icon";
import { useTextos } from "@/lib/i18n/cliente";

interface Props {
  name: string;
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  required?: boolean;
  disabled?: boolean;
}

/** Campo de senha com cadeado, botão mostrar/ocultar e aviso de Caps Lock. */
export function CampoSenha({ name, label, value, onChange, onBlur, error, hint, placeholder, autoComplete = "current-password", autoFocus, required, disabled }: Props) {
  const { t } = useTextos();
  const [visivel, setVisivel] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const verificarCaps = (e: KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState?.("CapsLock") ?? false);

  return (
    <div className="space-y-1.5">
      <Input
        name={name}
        type={visivel ? "text" : "password"}
        label={label}
        value={value}
        onChange={onChange}
        onBlur={() => { setCapsLock(false); onBlur?.(); }}
        onKeyUp={verificarCaps}
        onKeyDown={verificarCaps}
        error={error}
        hint={hint}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        required={required}
        disabled={disabled}
        spellCheck={false}
        autoCapitalize="none"
        leftIcon={<Icon name="lock" size="md" />}
        rightIcon={
          <button
            type="button"
            onClick={() => setVisivel((v) => !v)}
            aria-label={visivel ? t.comum.ocultarSenha : t.comum.mostrarSenha}
            title={visivel ? t.comum.ocultarSenha : t.comum.mostrarSenha}
            aria-pressed={visivel}
            tabIndex={-1}
            className="-mr-1.5 flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
          >
            <Icon name={visivel ? "visibility_off" : "visibility"} size="md" />
          </button>
        }
      />
      {capsLock && (
        <p className="pm-surgir flex items-center gap-1.5 text-xs font-medium text-[var(--status-warning-strong)]">
          <Icon name="keyboard_capslock" size="xs" />
          {t.entrar.capsLock}
        </p>
      )}
    </div>
  );
}
