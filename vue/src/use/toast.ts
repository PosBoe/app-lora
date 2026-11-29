// TOAST_MS is how long a toast stays.
export const TOAST_MS = 2200

// useToast is the one toast of the app: a short message at the bottom of the
// screen that hides itself. A new message replaces the shown one.
export const useToast = createGlobalState(() => {
  const message = shallowRef('')
  let timer: ReturnType<typeof setTimeout> | undefined

  function show(text: string) {
    message.value = text
    clearTimeout(timer)
    timer = setTimeout(() => {
      message.value = ''
    }, TOAST_MS)
  }

  return { message, show }
})
