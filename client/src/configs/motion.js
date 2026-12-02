export const transition = { duration: 0.2, ease: [0.16, 1, 0.3, 1] };

export const slideAnimation = (direction, delay = 0) => {
  const offset = 10;
  return {
    initial: {
      x: direction === "left" ? -offset : direction === "right" ? offset : 0,
      y: direction === "up" ? offset : direction === "down" ? -offset : 0,
      opacity: 0,
    },
    animate: {
      x: 0,
      y: 0,
      opacity: 1,
      transition: { ...transition, delay },
    },
    exit: {
      x: direction === "left" ? -offset : direction === "right" ? offset : 0,
      y: direction === "up" ? offset : direction === "down" ? -offset : 0,
      opacity: 0,
      transition: { duration: 0.14 },
    },
  };
};

export const fadeAnimation = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition },
  exit: { opacity: 0, transition: { duration: 0.14 } },
};

export const headTextAnimation = {
  initial: { y: 6, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition,
};

export const headContentAnimation = {
  initial: { y: 10, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { ...transition, delay: 0.08 },
};
