import type { ComputedRef, InjectionKey } from 'vue'

export interface FormFieldContext {
  errorsByPath: ComputedRef<Record<string, string>>
  onUpdate: (path: string, value: unknown) => void
  onTouch: (path: string) => void
  onValidate: () => void
}

export const FORM_FIELD_KEY: InjectionKey<FormFieldContext> = Symbol('formFieldContext')
