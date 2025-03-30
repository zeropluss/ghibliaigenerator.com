'use client';
import React from 'react';
import { Edit } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface RemixButtonProps {
    prompt: string;
    className?: string;
}

export const RemixButton: React.FC<RemixButtonProps> = ({ prompt, className = '' }) => {
    const router = useRouter();

    const handleClick = () => {
        const params = new URLSearchParams(window.location.search);
        params.set('prompt', prompt);
        router.push(`/generator?${params.toString()}`);
    };

    return (
        <button
            onClick={handleClick}
            className={`remix-button group inline-flex items-center justify-center rounded-full transition-colors ${className}`}
            aria-label="Remix this image"
        >
            <Edit className="h-5 w-5" />
        </button>
    );
};