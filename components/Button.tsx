import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '', 
  disabled,
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200";
  
  // UNAIR Theme Colors
  // Primary: #0F3B7F (Deep Blue)
  // Secondary: #FFC600 (Gold/Yellow)
  
  const variants = {
    // Deep Blue background, White text
    primary: "border-transparent text-white bg-[#0F3B7F] hover:bg-[#0A2A5E] focus:ring-[#0F3B7F]",
    
    // Gold background, Deep Blue text (High Contrast)
    secondary: "border-transparent text-[#0F3B7F] bg-[#FFC600] hover:bg-[#E6B200] focus:ring-[#FFC600]",
    
    // Red remains for Danger
    danger: "border-transparent text-white bg-red-600 hover:bg-red-700 focus:ring-red-500",
    
    // Outline with Blue text
    outline: "border-gray-300 text-[#0F3B7F] bg-white hover:bg-gray-50 focus:ring-[#0F3B7F]"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${isLoading || disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Memproses...
        </>
      ) : children}
    </button>
  );
};