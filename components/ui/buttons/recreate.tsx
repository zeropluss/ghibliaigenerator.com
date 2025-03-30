'use client';
import React, { ReactNode } from 'react';
import { FaRedo } from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import {Button} from "@/components/ui/button";

interface RecreateButtonProps {
    prompt: string;
    className?: string;
    children?: ReactNode;
}

export const RecreateButton: React.FC<RecreateButtonProps> = ({ prompt, className, children }) => {
    const router = useRouter();

    const handleClick = () => {
        const params = new URLSearchParams(window.location.search);
        params.set('prompt', prompt);
        params.set('next_action', 'generate');
        router.push(`/generator?${params.toString()}`);
    };

    return (
        <Button
            onClick={handleClick}
            variant="ghost"
            size="sm"
            className={className ?? "ml-2 hover:text-green-500"}
            aria-label="Recreate this image"
        >
            {children ? (
                children
            ) : (
                <>
                    <FaRedo className="mr-2 h-4 w-4" />
                    Remix
                </>
            )}
        </Button>
    );
};