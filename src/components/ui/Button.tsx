import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
}

/**
 * 再利用可能なボタンコンポーネント
 * Why: 一貫したスタイリングとアクセシビリティの確保
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const baseStyles = 'font-semibold rounded-full shadow-lg transform hover:scale-105 transition-transform duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2'
    
    const variants = {
      primary: 'bg-[#007bff] hover:bg-blue-600 text-white focus:ring-blue-500',
      secondary: 'bg-transparent border border-gray-600 hover:bg-gray-800 text-gray-200 focus:ring-gray-500',
      outline: 'border-2 border-[#007bff] text-[#007bff] hover:bg-[#007bff] hover:text-white focus:ring-blue-500'
    }
    
    const sizes = {
      sm: 'py-2 px-4 text-sm',
      md: 'py-4 px-8 text-base',
      lg: 'py-5 px-10 text-lg'
    }

    return (
      <button
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        ref={ref}
        {...props}
      />
    )
  }
)

Button.displayName = 'Button'
