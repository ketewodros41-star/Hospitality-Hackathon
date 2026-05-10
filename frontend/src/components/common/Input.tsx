import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
    return (
        <div className="w-full space-y-1.5">
            {label && (
                <label className="block text-sm font-medium text-gray-700 ml-1">
                    {label}
                </label>
            )}
            <input
                className={`w-full px-4 py-2.5 bg-white border ${error ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-200'
                    } rounded-lg focus:ring-2 focus:ring-[#C5A059]/30 focus:border-[#C5A059] outline-none transition-all ${className}`}
                {...props}
            />
            {error && (
                <p className="text-xs text-red-500 ml-1 mt-1 font-medium">
                    {error}
                </p>
            )}
        </div>
    );
};
