import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type PageMotionProps = {
  children: ReactNode;
  className?: string;
};

export default function PageMotion({
  children,
  className,
}: PageMotionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 10 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.3,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.div>
  );
}
