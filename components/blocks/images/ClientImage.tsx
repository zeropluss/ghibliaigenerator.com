"use client";

import Image from "next/image";
import { usePathname } from 'next/navigation';


interface ClientImageProps {
    src: string;
    alt: string;
    imageId: string;
    isPublic: boolean;
    isNsfw: boolean;
    className?: string;
    imageWidth: number;
    imageHeight: number;
}

export const ClientImage: React.FC<ClientImageProps> = ({
    src,
    alt,
    imageId,
    isPublic,
    isNsfw,
    className,
    imageWidth,
    imageHeight
}) => {
    const pathname = usePathname();

    return (
        <div style={{ position: 'relative', aspectRatio: `${imageWidth} / ${imageHeight}` }}>
            <Image
                src={src}
                alt={alt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className={`transition-transform duration-300 group-hover:scale-105 object-cover ${className || ''}`}
                unoptimized={!isPublic || isNsfw}
                crossOrigin="anonymous"
                onError={(_e) => {
                    console.error(`Image load failed: ${src}`, {
                        imageId,
                        imageUrl: src,
                        currentPath: pathname,
                    });
                }}
            />
        </div>
    );
};

export default ClientImage;
