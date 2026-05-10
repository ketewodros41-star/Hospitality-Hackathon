import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    title: string;
    subtitle?: string;
    onClose: () => void;
    children: React.ReactNode;
    actions?: React.ReactNode;
    size?: 'md' | 'lg' | 'xl';
}

const sizeClasses = {
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
};

export const Modal: React.FC<ModalProps> = ({
    isOpen,
    title,
    subtitle,
    onClose,
    children,
    actions,
    size = 'md',
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
                type="button"
                aria-label="Close modal backdrop"
                onClick={onClose}
                className="absolute inset-0 bg-[#07111a]/45 backdrop-blur-sm"
            />
            <div className={`relative w-full ${sizeClasses[size]} max-h-[90vh] overflow-hidden rounded-[28px] border border-white/60 bg-[#FCFBF8] shadow-[0_28px_120px_rgba(8,18,31,0.26)]`}>
                <div className="flex items-start justify-between gap-6 border-b border-[#EDE7DB] bg-[linear-gradient(135deg,rgba(197,160,89,0.14),rgba(255,255,255,0.92))] px-7 py-6">
                    <div>
                        <h2 className="text-2xl font-bold text-[#1B2B3A]">{title}</h2>
                        {subtitle ? <p className="mt-1 text-sm text-gray-500">{subtitle}</p> : null}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-2xl border border-[#E4D7BC] bg-white/80 p-2 text-gray-500 transition hover:text-[#1B2B3A]"
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="max-h-[calc(90vh-150px)] overflow-y-auto px-7 py-6">
                    {children}
                </div>
                {actions ? (
                    <div className="flex items-center justify-end gap-3 border-t border-[#EDE7DB] bg-white/80 px-7 py-5">
                        {actions}
                    </div>
                ) : null}
            </div>
        </div>
    );
};
