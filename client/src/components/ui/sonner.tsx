import { Toaster as Sonner, type ToasterProps } from "sonner"

// light only, so the theme switching from next-themes is left out
const Toaster = (props: ToasterProps) => (
  <Sonner
    theme="light"
    style={
      {
        "--normal-bg": "var(--background)",
        "--normal-text": "var(--foreground)",
        "--normal-border": "var(--foreground)",
        "--border-radius": "var(--radius)",
      } as React.CSSProperties
    }
    {...props}
  />
)

export { Toaster }
