import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cx } from '@/utils/format';

interface FieldWrapProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

function FieldWrap({ label, error, hint, required, htmlFor, children }: FieldWrapProps & { htmlFor?: string; children: ReactNode }) {
  return (
    <div className="field">
      {label && <label className="field__label" htmlFor={htmlFor}>{label}{required && <span aria-hidden> *</span>}</label>}
      {children}
      {error ? <span className="field__error" role="alert">{error}</span> : hint ? <span className="field__hint">{hint}</span> : null}
    </div>
  );
}

interface AppInputProps extends InputHTMLAttributes<HTMLInputElement>, FieldWrapProps {
  icon?: ReactNode;
}

export const AppInput = forwardRef<HTMLInputElement, AppInputProps>(function AppInput(
  { label, error, hint, required, icon, className, id, name, ...rest },
  ref,
) {
  const input = (
    <input
      ref={ref}
      id={id ?? name}
      name={name}
      className={cx('input', error && 'input--error', Boolean(icon) && 'input-affix-input', className)}
      aria-invalid={Boolean(error)}
      {...rest}
    />
  );
  return (
    <FieldWrap label={label} error={error} hint={hint} required={required} htmlFor={id ?? name}>
      {icon ? <div className="input-affix">{icon}{input}</div> : input}
    </FieldWrap>
  );
});

interface AppTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldWrapProps {}

export const AppTextarea = forwardRef<HTMLTextAreaElement, AppTextareaProps>(function AppTextarea(
  { label, error, hint, required, className, id, name, ...rest },
  ref,
) {
  return (
    <FieldWrap label={label} error={error} hint={hint} required={required} htmlFor={id ?? name}>
      <textarea
        ref={ref}
        id={id ?? name}
        name={name}
        className={cx('textarea', error && 'textarea--error', className)}
        aria-invalid={Boolean(error)}
        {...rest}
      />
    </FieldWrap>
  );
});

interface AppSelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldWrapProps {
  options: Array<{ value: string | number; label: string }>;
  placeholder?: string;
}

export const AppSelect = forwardRef<HTMLSelectElement, AppSelectProps>(function AppSelect(
  { label, error, hint, required, options, placeholder, className, id, name, ...rest },
  ref,
) {
  return (
    <FieldWrap label={label} error={error} hint={hint} required={required} htmlFor={id ?? name}>
      <select
        ref={ref}
        id={id ?? name}
        name={name}
        className={cx('select', error && 'select--error', className)}
        aria-invalid={Boolean(error)}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </FieldWrap>
  );
});
