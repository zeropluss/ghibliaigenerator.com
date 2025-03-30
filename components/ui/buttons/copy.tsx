'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { toast } from "sonner";

interface CopyButtonProps {
    text: string;
    buttonText?: string;
}

export const CopyButton: React.FC<CopyButtonProps> = ({ text, buttonText }) => {
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard");
    };

    return (
        <Button 
            variant="ghost"
            size={buttonText ? "sm" : "icon"}
            onClick={handleCopy}
            className="hover:text-green-500 transition-colors duration-200"
        >
            <Copy className="h-4 w-4" />
            {buttonText && <span className="ml-2">{buttonText}</span>}
        </Button>
    );
};