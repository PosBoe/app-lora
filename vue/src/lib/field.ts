import type { ComputedRef, InjectionKey } from 'vue'

// FieldContext is what UiField tells the control inside it: the id of its
// error text, when it shows one. The control names it in aria-describedby
// and sets aria-invalid, so a screen reader reads the error with the field.
export interface FieldContext {
  errorId: string | undefined
}

// FIELD_CONTEXT is the injection key of FieldContext.
export const FIELD_CONTEXT: InjectionKey<ComputedRef<FieldContext>> = Symbol('ui-field')
