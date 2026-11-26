import type { InputHTMLAttributes } from 'vue'

// InputAttrs are the native attributes that a caller may set on the <input>
// of UiInput. autocomplete is a plain string: Vue's own type is a union too
// large for the type checker.
export type InputAttrs = { autocomplete?: string } & Pick<
  InputHTMLAttributes,
  | 'type'
  | 'placeholder'
  | 'autofocus'
  | 'inputmode'
  | 'spellcheck'
  | 'maxlength'
  | 'name'
  | 'id'
  | 'disabled'
  | 'readonly'
  | 'required'
  | 'aria-describedby'
>
