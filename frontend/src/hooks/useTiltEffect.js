import { useMotionValue, useTransform } from 'framer-motion';

// Cursor-tracked 3D tilt — continuous rotateX/rotateY derived from pointer
// position within the element bounds. Pure CSS transform, no WebGL.
export function useTiltEffect({ max = 8, scale = 1.02 } = {}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-0.5, 0.5], [max, -max]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-max, max]);

  const onMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return {
    style: { rotateX, rotateY },
    onMouseMove,
    onMouseLeave,
    whileHover: { scale },
  };
}

export default useTiltEffect;
