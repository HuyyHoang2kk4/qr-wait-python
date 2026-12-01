import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const base =
    'inline-flex min-h-[48px] items-center justify-center rounded-lg px-4 py-2 font-medium transition disabled:opacity-50';
  const styles: Record<string, string> = {
    primary: 'bg-primary text-white hover:bg-indigo-700',
    secondary:
      'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100',
    danger: 'bg-danger text-white hover:bg-red-700',
  };
  return <button className={`${base} ${styles[variant]} ${className}`} {...props} />;
}
