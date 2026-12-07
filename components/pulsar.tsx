"use client";

import { motion, useReducedMotion } from "framer-motion";

type Props = { children: React.ReactNode; ativo?: boolean; className?: string };

// Faz a ação principal da tela "respirar" de leve, para a criança saber onde tocar.
export const Pulsar = ({ children, ativo = true, className }: Props) => {
  const reduzir = useReducedMotion();
  const animar = ativo && !reduzir;

  return (
    <motion.div
      className={className}
      animate={animar ? { scale: [1, 1.05, 1] } : { scale: 1 }}
      transition={animar ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" } : undefined}
    >
      {children}
    </motion.div>
  );
};
