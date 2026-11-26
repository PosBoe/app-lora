// The app hosts its fonts: the build bundles them, so the UI loads no font
// from another server. Onest is the UI face; JetBrains Mono is for a DevEUI,
// a payload, a URL, a login, and a secret.
//
// Each subset is one file. The browser loads a subset only for text that
// needs it: latin-ext holds the Romanian ș and ț, cyrillic holds Russian.
import '@fontsource/onest/latin-400.css'
import '@fontsource/onest/latin-500.css'
import '@fontsource/onest/latin-600.css'
import '@fontsource/onest/latin-ext-400.css'
import '@fontsource/onest/latin-ext-500.css'
import '@fontsource/onest/latin-ext-600.css'
import '@fontsource/onest/cyrillic-400.css'
import '@fontsource/onest/cyrillic-500.css'
import '@fontsource/onest/cyrillic-600.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource/jetbrains-mono/latin-ext-400.css'
import '@fontsource/jetbrains-mono/latin-ext-500.css'
import '@fontsource/jetbrains-mono/cyrillic-400.css'
import '@fontsource/jetbrains-mono/cyrillic-500.css'
