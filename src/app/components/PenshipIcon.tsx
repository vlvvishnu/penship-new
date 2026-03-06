import logoImage from '@/assets/23135d8e408e11b083eca9b14a42faac4de3d36b.png';

interface PenshipIconProps {
  className?: string;
  size?: number;
}

export function PenshipIcon({ className = "", size = 32 }: PenshipIconProps) {
  return (
    <img 
      src={logoImage}
      alt="Penship Logo"
      className={`rounded-lg ${className}`}
      style={{ width: size, height: size }}
    />
  );
}