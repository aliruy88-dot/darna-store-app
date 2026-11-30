import { useState, type ImgHTMLAttributes } from 'react';
import { ImageOff } from 'lucide-react';

interface Props extends ImgHTMLAttributes<HTMLImageElement> { src?: string; fallback?: string; wrapperClassName?: string; }
export function ImageWithFallback({ src, fallback = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80', className = '', wrapperClassName = '', ...props }: Props) {
  const [failed, setFailed] = useState(false);
  const image = failed || !src ? fallback : src;
  return <div className={`relative overflow-hidden bg-sand-100 ${wrapperClassName}`}>
    {failed || !src ? <div className="absolute inset-0 grid place-items-center text-clay-300"><ImageOff className="h-10 w-10" /></div> : null}
    <img {...props} src={image} onError={() => setFailed(true)} className={`h-full w-full object-cover ${failed || !src ? 'opacity-0' : 'opacity-100'} ${className}`} />
  </div>;
}
