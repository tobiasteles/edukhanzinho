"use client"

import { Toaster as Sonner, ToasterProps } from "sonner"

// Avisos com fundo sólido e cores do Edukhanzinho. Ficam no topo para não cobrir o botão "Verificar".
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-center"
      richColors
      className="toaster group"
      toastOptions={{ classNames: { toast: "!rounded-2xl !border-2 !shadow-lg !text-base" } }}
      style={
        {
          "--normal-bg": "#ffffff",
          "--normal-text": "#1b2559",
          "--normal-border": "#e6ddc3",
          "--success-bg": "#dcf5e4",
          "--success-text": "#197a41",
          "--success-border": "#22a559",
          "--error-bg": "#ffe4e4",
          "--error-text": "#d13a40",
          "--error-border": "#ff5a5f",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
